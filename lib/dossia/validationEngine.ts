import {
  CaseRecord,
  Client,
  ComplianceRule,
  DocumentRecord,
  Finding,
  NegativeControlResult,
} from './types';
import { formatCurrency, formatDateFR } from './i18n';

function parseEuro(val?: string): number | null {
  if (!val) return null;
  const cleaned = val
    .replace(/[€\s\u00A0]/g, '')
    .replace(',', '.')
    .replace(/[^\d.-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

function getFieldValue(doc: DocumentRecord, key: string): string {
  const f = doc.extractedFields.find((x) => x.key === key);
  return f ? f.currentValue.trim() : '';
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface ValidationOutcome {
  findings: Finding[];
  negativeControls: NegativeControlResult[];
  declaredAmountHt: number;
  declaredAmountTtc: number;
  vatDiscrepancy: number;
  paymentDiscrepancy: number;
  totalTrackedDiscrepancy: number;
}

/**
 * Deterministic client-side compliance validation engine.
 * - Excludes duplicate, superseded, rejected, unsupported, and quarantined documents.
 * - Preserves reviewer decisions (comments, owner, exception approvals) across revalidations.
 * - Produces exact F01-F05 findings and negative controls for DEMO-VAT-001.
 */
export function runCaseValidation(
  caseRecord: CaseRecord,
  client: Client | undefined,
  allCaseDocs: DocumentRecord[],
  rules: ComplianceRule[],
  existingFindings: Finding[],
  referenceDate: string
): ValidationOutcome {
  const activeRule = (category: Finding['category']) =>
    rules.find((r) => r.category === category && r.active);

  // Only consider active, non-duplicate, non-superseded documents
  const activeDocs = allCaseDocs.filter(
    (d) =>
      d.status !== 'duplicate' &&
      d.status !== 'superseded' &&
      d.status !== 'rejected' &&
      d.status !== 'unsupported' &&
      d.status !== 'quarantined'
  );

  const invoices = activeDocs.filter((d) => d.docType === 'supplier_invoice');
  const payments = activeDocs.filter((d) => d.docType === 'payment_proof');
  const certificates = activeDocs.filter((d) => d.docType === 'eligibility_certificate');

  const generated: Finding[] = [];
  const negativeControls: NegativeControlResult[] = [];

  const isDemoVat = caseRecord.id === 'DEMO-VAT-001';
  let seqCounter = 1;

  const preserveOrCreate = (
    deterministicId: string,
    draft: Omit<Finding, 'id' | 'comments' | 'decisionHistory' | 'createdAt' | 'ownerId'> & {
      ownerId?: string;
    }
  ): Finding => {
    const prev = existingFindings.find(
      (f) => f.id === deterministicId && f.caseId === caseRecord.id
    );
    if (prev) {
      return {
        ...draft,
        id: deterministicId,
        status: prev.status === 'resolved' ? 'open' : prev.status,
        ownerId: prev.ownerId || draft.ownerId || caseRecord.assignedHandlerId,
        exceptionJustification: prev.exceptionJustification,
        comments: prev.comments,
        decisionHistory: prev.decisionHistory,
        createdAt: prev.createdAt,
      };
    }
    return {
      ...draft,
      id: deterministicId,
      ownerId: draft.ownerId || caseRecord.assignedHandlerId,
      comments: [],
      decisionHistory: [],
      createdAt: `${referenceDate}T09:00:00`,
    };
  };

  let declaredAmountHt = 0;
  let declaredAmountTtc = 0;
  let vatDiscrepancy = 0;
  let paymentDiscrepancy = 0;

  // 1. Invoice checks (Line arithmetic, VAT calculation, Printed TTC arithmetic, Due date)
  const vatRule = activeRule('vat_calculation');
  const arithRule = activeRule('financial_arithmetic');
  const payRule = activeRule('payment_reconciliation');

  for (const inv of invoices) {
    const invRef = getFieldValue(inv, 'invoice_ref') || inv.fileName;
    const ht = parseEuro(getFieldValue(inv, 'amount_ht')) ?? 0;
    const vatRate = parseEuro(getFieldValue(inv, 'vat_rate')) ?? 20;
    const printedVat = parseEuro(getFieldValue(inv, 'vat_amount')) ?? 0;
    const printedTtc = parseEuro(getFieldValue(inv, 'amount_ttc')) ?? 0;
    const dueDate = getFieldValue(inv, 'due_date');

    declaredAmountHt = round2(declaredAmountHt + ht);
    declaredAmountTtc = round2(declaredAmountTtc + printedTtc);

    // Negative control / check: Line item arithmetic
    if (inv.lineItems && inv.lineItems.length > 0) {
      const linesSum = round2(
        inv.lineItems.reduce((acc, l) => acc + round2(l.quantity * l.unitPrice), 0)
      );
      const lineDiff = Math.abs(round2(linesSum - ht));
      if (lineDiff <= (arithRule?.toleranceEur ?? 0.01)) {
        const first = inv.lineItems[0];
        negativeControls.push({
          id: `NC-LINE-${inv.id}`,
          caseId: caseRecord.id,
          documentId: inv.id,
          labelFr: 'Cohérence arithmétique des lignes de facture',
          labelEn: 'Invoice line-item arithmetic consistency',
          detail: `${first.quantity} × ${formatCurrency(first.unitPrice)} = ${formatCurrency(linesSum)} (HT conforme)`,
          passed: true,
        });
      } else if (arithRule) {
        generated.push(
          preserveOrCreate(`${caseRecord.id}-ARITH-${seqCounter++}`, {
            orgId: caseRecord.orgId,
            caseId: caseRecord.id,
            documentId: inv.id,
            sourceReference: `${invRef} — Page 1`,
            ruleId: arithRule.id,
            ruleVersion: arithRule.version,
            category: 'financial_arithmetic',
            titleFr: 'Écart arithmétique sur total HT des lignes',
            titleEn: 'Line-item subtotal HT arithmetic discrepancy',
            observedValue: formatCurrency(ht),
            expectedValue: formatCurrency(linesSum),
            discrepancyText: `Écart HT de ${formatCurrency(lineDiff)}`,
            severity: arithRule.severity,
            status: 'open',
            financialAmount: lineDiff,
            suggestedActionFr: 'Vérifier les quantités et prix unitaires sur la facture originale.',
            suggestedActionEn: 'Verify quantities and unit prices on the original invoice.',
            blocksApproval: arithRule.blocksApproval,
          })
        );
      }
    }

    // Negative control / check: HT + printed VAT = printed TTC
    const printedSum = round2(ht + printedVat);
    const ttcConsistencyDiff = Math.abs(round2(printedSum - printedTtc));
    if (ttcConsistencyDiff <= 0.01) {
      negativeControls.push({
        id: `NC-TTC-${inv.id}`,
        caseId: caseRecord.id,
        documentId: inv.id,
        labelFr: 'Somme HT + TVA imprimée = TTC imprimé',
        labelEn: 'Printed HT + printed VAT = printed TTC',
        detail: `${formatCurrency(ht)} + ${formatCurrency(printedVat)} = ${formatCurrency(printedTtc)} (cohérent sur pièce)`,
        passed: true,
      });
    } else if (arithRule) {
      generated.push(
        preserveOrCreate(`${caseRecord.id}-TTC-${seqCounter++}`, {
          orgId: caseRecord.orgId,
          caseId: caseRecord.id,
          documentId: inv.id,
          sourceReference: `${invRef} — Page 1`,
          ruleId: arithRule.id,
          ruleVersion: arithRule.version,
          category: 'financial_arithmetic',
          titleFr: 'Incohérence entre HT + TVA et TTC imprimé',
          titleEn: 'Mismatch between HT + VAT and printed TTC',
          observedValue: formatCurrency(printedTtc),
          expectedValue: formatCurrency(printedSum),
          discrepancyText: `Écart TTC de ${formatCurrency(ttcConsistencyDiff)}`,
          severity: arithRule.severity,
          status: 'open',
          financialAmount: ttcConsistencyDiff,
          suggestedActionFr: 'Vérifier le total TTC imprimé et demander une facture rectificative.',
          suggestedActionEn: 'Verify printed TTC total and request a corrected invoice.',
          blocksApproval: arithRule.blocksApproval,
        })
      );
    }

    // Check F01: VAT Calculation (single underlying issue!)
    const expectedVat = round2((ht * vatRate) / 100);
    const expectedCorrectTtc = round2(ht + expectedVat);
    const vatDiff = round2(Math.abs(expectedVat - printedVat));
    if (vatRule && vatDiff > (vatRule.toleranceEur ?? 0.01)) {
      const fId = isDemoVat ? 'F01' : `${caseRecord.id}-VAT-${seqCounter++}`;
      vatDiscrepancy = round2(vatDiscrepancy + vatDiff);
      generated.push(
        preserveOrCreate(fId, {
          orgId: caseRecord.orgId,
          caseId: caseRecord.id,
          documentId: inv.id,
          sourceReference: `${invRef} — Page 1 (Section TVA)`,
          ruleId: vatRule.id,
          ruleVersion: vatRule.version,
          category: 'vat_calculation',
          titleFr: `Écart de calcul de TVA (${vatRate}%) sur facture ${invRef}`,
          titleEn: `VAT calculation discrepancy (${vatRate}%) on invoice ${invRef}`,
          observedValue: `${formatCurrency(printedVat)} (TTC imprimé : ${formatCurrency(printedTtc)})`,
          expectedValue: `${formatCurrency(expectedVat)} (TTC théorique : ${formatCurrency(expectedCorrectTtc)})`,
          discrepancyText: `TVA attendue ${formatCurrency(expectedVat)} au lieu de ${formatCurrency(printedVat)} — écart de ${formatCurrency(vatDiff)} (TTC corrigé : ${formatCurrency(expectedCorrectTtc)}). Comptabilisé comme une anomalie unique.`,
          severity: vatRule.severity,
          status: 'open',
          financialAmount: vatDiff,
          suggestedActionFr:
            'Corriger le montant de TVA extrait ou solliciter une facture rectificative auprès du fournisseur avant déclaration CA3.',
          suggestedActionEn:
            'Correct the extracted VAT amount or request a revised supplier invoice before VAT filing.',
          blocksApproval: vatRule.blocksApproval,
        })
      );
    }

    // Check Invoice due date (negative control when dueDate >= referenceDate)
    if (dueDate) {
      if (dueDate >= referenceDate) {
        negativeControls.push({
          id: `NC-DUE-${inv.id}`,
          caseId: caseRecord.id,
          documentId: inv.id,
          labelFr: "Échéance de paiement de la facture non dépassée",
          labelEn: 'Invoice payment due date not yet passed',
          detail: `Échéance ${formatDateFR(dueDate)} ≥ date de référence ${formatDateFR(referenceDate)}`,
          passed: true,
        });
      } else {
        // Only flag overdue if payment does not cover invoice
        const matchingPayment = payments.find(
          (p) => getFieldValue(p, 'invoice_ref') === invRef
        );
        const paidAmt = matchingPayment ? (parseEuro(getFieldValue(matchingPayment, 'payment_amount')) ?? 0) : 0;
        if (paidAmt < printedTtc) {
          generated.push(
            preserveOrCreate(`${caseRecord.id}-OVERDUE-${seqCounter++}`, {
              orgId: caseRecord.orgId,
              caseId: caseRecord.id,
              documentId: inv.id,
              sourceReference: `${invRef} — Page 1 (Échéance)`,
              ruleId: 'RULE-DUE-01',
              ruleVersion: 'v1.0',
              category: 'cross_document',
              titleFr: `Échéance de paiement dépassée pour ${invRef}`,
              titleEn: `Payment due date passed for ${invRef}`,
              observedValue: formatDateFR(dueDate),
              expectedValue: `≥ ${formatDateFR(referenceDate)}`,
              discrepancyText: `Facture échue au ${formatDateFR(dueDate)} avec solde non rapproché.`,
              severity: 'medium',
              status: 'open',
              suggestedActionFr: 'Vérifier le règlement complémentaire ou relancer le client.',
              suggestedActionEn: 'Verify supplementary settlement or follow up with client.',
              blocksApproval: false,
            })
          );
        }
      }
    }

    // 2. Payment Reconciliation (F02) + Reference matching negative control
    const matchingPayment = payments.find(
      (p) => getFieldValue(p, 'invoice_ref') === invRef || payments.length === 1
    );
    if (matchingPayment) {
      const payRef = getFieldValue(matchingPayment, 'payment_ref') || matchingPayment.fileName;
      const payInvRef = getFieldValue(matchingPayment, 'invoice_ref');
      const paidAmount = parseEuro(getFieldValue(matchingPayment, 'payment_amount')) ?? 0;

      if (payInvRef && payInvRef === invRef) {
        negativeControls.push({
          id: `NC-REF-${matchingPayment.id}`,
          caseId: caseRecord.id,
          documentId: matchingPayment.id,
          labelFr: 'Correspondance de référence facture / justificatif de paiement',
          labelEn: 'Invoice reference matches payment evidence',
          detail: `Référence ${invRef} identique sur facture et preuve ${payRef}`,
          passed: true,
        });
      }

      const payDiff = round2(Math.abs(printedTtc - paidAmount));
      if (payRule && payDiff > (payRule.toleranceEur ?? 0.01)) {
        const fId = isDemoVat ? 'F02' : `${caseRecord.id}-PAY-${seqCounter++}`;
        paymentDiscrepancy = round2(paymentDiscrepancy + payDiff);
        generated.push(
          preserveOrCreate(fId, {
            orgId: caseRecord.orgId,
            caseId: caseRecord.id,
            documentId: matchingPayment.id,
            sourceReference: `${payRef} — Page 1 vs ${invRef}`,
            ruleId: payRule.id,
            ruleVersion: payRule.version,
            category: 'payment_reconciliation',
            titleFr: `Écart de rapprochement bancaire entre ${payRef} et ${invRef}`,
            titleEn: `Payment reconciliation discrepancy between ${payRef} and ${invRef}`,
            observedValue: formatCurrency(paidAmount),
            expectedValue: `${formatCurrency(printedTtc)} (TTC imprimé facture)`,
            discrepancyText: `Le paiement de ${formatCurrency(paidAmount)} diffère du total imprimé de la facture (${formatCurrency(printedTtc)}) de ${formatCurrency(payDiff)}. Rapprochement requis.`,
            severity: payRule.severity,
            status: 'open',
            financialAmount: payDiff,
            suggestedActionFr:
              'Demander au client un justificatif de solde, un avoir fournisseur ou une explication de retenue.',
            suggestedActionEn:
              'Request balance settlement proof, supplier credit note, or retention explanation from client.',
            blocksApproval: payRule.blocksApproval,
          })
        );
      }
    }
  }

  // 3. Certificate checks: Expiry (F03) & Identity Mismatch (F04)
  const expiryRule = activeRule('expired_document');
  const identityRule = activeRule('identity_mismatch');
  const expectedCustomerId =
    (invoices[0] ? getFieldValue(invoices[0], 'customer_id') : '') || client?.code || '';

  for (const cert of certificates) {
    const certRef = getFieldValue(cert, 'certificate_ref') || cert.fileName;
    const expiryDate = getFieldValue(cert, 'expiry_date');
    const entityId = getFieldValue(cert, 'entity_id');

    if (expiryRule && expiryDate && expiryDate < referenceDate) {
      const fId = isDemoVat ? 'F03' : `${caseRecord.id}-EXP-${seqCounter++}`;
      generated.push(
        preserveOrCreate(fId, {
          orgId: caseRecord.orgId,
          caseId: caseRecord.id,
          documentId: cert.id,
          sourceReference: `${certRef} — Page 1 (Date d'expiration)`,
          ruleId: expiryRule.id,
          ruleVersion: expiryRule.version,
          category: 'expired_document',
          titleFr: `Attestation d'éligibilité expirée (${certRef})`,
          titleEn: `Eligibility certificate expired (${certRef})`,
          observedValue: formatDateFR(expiryDate),
          expectedValue: `Valide au ${formatDateFR(referenceDate)}`,
          discrepancyText: `L'attestation ${certRef} a expiré le ${formatDateFR(expiryDate)}, avant la date de référence de revue (${formatDateFR(referenceDate)}).`,
          severity: expiryRule.severity,
          status: 'open',
          suggestedActionFr:
            'Demander une attestation d’éligibilité renouvelée et valide à la date de contrôle.',
          suggestedActionEn:
            'Request a renewed eligibility certificate valid on the review reference date.',
          blocksApproval: expiryRule.blocksApproval,
        })
      );
    }

    if (identityRule && expectedCustomerId && entityId && entityId !== expectedCustomerId) {
      const fId = isDemoVat ? 'F04' : `${caseRecord.id}-ID-${seqCounter++}`;
      generated.push(
        preserveOrCreate(fId, {
          orgId: caseRecord.orgId,
          caseId: caseRecord.id,
          documentId: cert.id,
          sourceReference: `${certRef} — Page 1 (Identifiant entité)`,
          ruleId: identityRule.id,
          ruleVersion: identityRule.version,
          category: 'identity_mismatch',
          titleFr: `Discordance d'identifiant client sur ${certRef}`,
          titleEn: `Customer identifier mismatch on ${certRef}`,
          observedValue: entityId,
          expectedValue: expectedCustomerId,
          discrepancyText: `L'identifiant entité sur l'attestation (${entityId}) ne correspond pas à l'identifiant client du dossier (${expectedCustomerId}).`,
          severity: identityRule.severity,
          status: 'open',
          suggestedActionFr:
            'Vérifier la cohérence SIREN/identifiant client et obtenir une attestation corrigée.',
          suggestedActionEn:
            'Verify customer identifier consistency and obtain a corrected certificate.',
          blocksApproval: identityRule.blocksApproval,
        })
      );
    }
  }

  // 4. Missing Mandatory Checklist Evidence (F05)
  const missingRule = activeRule('missing_evidence');
  if (missingRule) {
    for (const item of caseRecord.checklist) {
      if (item.mandatory && (item.status === 'missing' || item.status === 'rejected')) {
        const fId =
          isDemoVat && item.index === 4 ? 'F05' : `${caseRecord.id}-MISS-${item.index}`;
        generated.push(
          preserveOrCreate(fId, {
            orgId: caseRecord.orgId,
            caseId: caseRecord.id,
            checklistItemIndex: item.index,
            sourceReference: `Élément de checklist n°${item.index} (${item.labelFr})`,
            ruleId: missingRule.id,
            ruleVersion: missingRule.version,
            category: 'missing_evidence',
            titleFr: `Pièce obligatoire manquante : ${item.labelFr}`,
            titleEn: `Missing mandatory evidence: ${item.labelEn}`,
            observedValue: item.status === 'rejected' ? 'Rejetée' : 'Absente',
            expectedValue: 'Pièce fournie et validée',
            discrepancyText: `La pièce obligatoire « ${item.labelFr} » (checklist n°${item.index}) est manquante dans le dossier.`,
            severity: missingRule.severity,
            status: 'open',
            suggestedActionFr:
              'Émettre une demande de pièce via le portail client ou téléverser le document signé.',
            suggestedActionEn:
              'Issue an evidence request via the client portal or upload the signed document.',
            blocksApproval: missingRule.blocksApproval,
          })
        );
      }
    }
  }

  // Keep any manually created or non-auto findings that were resolved or exception-approved
  // Note: active findings whose discrepancy was fixed are automatically omitted from open issues;
  // if previously existed and now fixed, mark them resolved in history if needed.
  const totalTrackedDiscrepancy = round2(vatDiscrepancy + paymentDiscrepancy);

  return {
    findings: generated,
    negativeControls,
    declaredAmountHt,
    declaredAmountTtc,
    vatDiscrepancy,
    paymentDiscrepancy,
    totalTrackedDiscrepancy,
  };
}

/**
 * Checks whether a case is eligible for human approval.
 * AI can NEVER approve; mandatory checklist items, blocking unresolved findings, and reviewer sign-off are enforced.
 */
export function evaluateApprovalGate(
  caseRecord: CaseRecord,
  caseFindings: Finding[]
): {
  canApprove: boolean;
  blockers: { fr: string; en: string }[];
} {
  const blockers: { fr: string; en: string }[] = [];

  const missingMandatory = caseRecord.checklist.filter(
    (c) => c.mandatory && c.status !== 'provided' && c.status !== 'validated'
  );
  if (missingMandatory.length > 0) {
    blockers.push({
      fr: `${missingMandatory.length} pièce(s) obligatoire(s) manquante(s) ou rejetée(s) (${missingMandatory.map((m) => m.labelFr).join(', ')}).`,
      en: `${missingMandatory.length} mandatory evidence item(s) missing or rejected (${missingMandatory.map((m) => m.labelEn).join(', ')}).`,
    });
  }

  const blockingFindings = caseFindings.filter(
    (f) => f.blocksApproval && f.status !== 'resolved' && f.status !== 'exception_approved'
  );
  if (blockingFindings.length > 0) {
    blockers.push({
      fr: `${blockingFindings.length} anomalie(s) bloquante(s) non résolue(s) ou sans exception approuvée (${blockingFindings.map((f) => f.id).join(', ')}).`,
      en: `${blockingFindings.length} blocking finding(s) unresolved or without approved exception (${blockingFindings.map((f) => f.id).join(', ')}).`,
    });
  }

  if (!caseRecord.reviewerSignedOff) {
    blockers.push({
      fr: 'Signature électronique simulée du réviseur habilité requise avant approbation finale.',
      en: 'Authorized reviewer sign-off is required before final approval.',
    });
  }

  return {
    canApprove: blockers.length === 0,
    blockers,
  };
}
