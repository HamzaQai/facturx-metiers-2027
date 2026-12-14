import { PLATFORM_MAP } from "../data/platforms.ts";
import { formatEur, formatFrDate, type ScoredRecommendation } from "./scoring.ts";

export type CurrentToolId =
  | "none"
  | "excel"
  | "pennylane"
  | "indy"
  | "tiime"
  | "qonto"
  | "shine"
  | "abby"
  | "axonaut"
  | "freebe"
  | "henrri"
  | "sage"
  | "ebp"
  | "cegid"
  | "other_non_pa";

export interface CurrentToolOption {
  id: CurrentToolId;
  label: string;
  shortLabel: string;
}

export const CURRENT_TOOLS: CurrentToolOption[] = [
  { id: "none", label: "Non renseigné / création", shortLabel: "Non renseigné" },
  { id: "excel", label: "Excel / Word / PDF simple", shortLabel: "Excel / PDF" },
  { id: "sage", label: "Sage (50 / 100 / Active)", shortLabel: "Sage" },
  { id: "ebp", label: "EBP Facturation / Compta", shortLabel: "EBP" },
  { id: "cegid", label: "Cegid (Loop / Quadra / XRP)", shortLabel: "Cegid" },
  { id: "pennylane", label: "Pennylane", shortLabel: "Pennylane" },
  { id: "indy", label: "Indy", shortLabel: "Indy" },
  { id: "tiime", label: "Tiime", shortLabel: "Tiime" },
  { id: "qonto", label: "Qonto", shortLabel: "Qonto" },
  { id: "shine", label: "Shine", shortLabel: "Shine" },
  { id: "abby", label: "Abby", shortLabel: "Abby" },
  { id: "axonaut", label: "Axonaut", shortLabel: "Axonaut" },
  { id: "freebe", label: "Freebe", shortLabel: "Freebe" },
  { id: "henrri", label: "Henrri", shortLabel: "Henrri" },
  { id: "other_non_pa", label: "Facture.net / Autre outil", shortLabel: "Autre outil" },
];

export interface MigrationVerdict {
  toolId: CurrentToolId;
  toolLabel: string;
  tone: "danger" | "emerald" | "blue" | "amber";
  badge: string;
  headline: string;
  detail: string;
  action: string;
}

export function analyzeCurrentTool(
  toolId: CurrentToolId,
  top3: ScoredRecommendation[],
  recoversVat: boolean
): MigrationVerdict | null {
  if (!toolId || toolId === "none") return null;

  const opt = CURRENT_TOOLS.find((t) => t.id === toolId);
  const toolLabel = opt?.label ?? toolId;
  const top1 = top3[0];
  const unit = recoversVat ? "HT/an" : "TTC/an";
  const top1Str = top1
    ? `${top1.platform.name} (${top1.isCustomQuoteVolume ? "sur devis" : top1.effectiveAnnualCost === 0 ? "0 €/an" : `${formatEur(top1.effectiveAnnualCost)} ${unit}`})`
    : "une PA gratuite à 0 €/an";

  if (toolId === "excel") {
    return {
      toolId,
      toolLabel,
      tone: "danger",
      badge: "Migration obligatoire",
      headline: "Excel / Word / PDF simple : non conforme à la réforme 2027",
      detail:
        "À compter du 1er septembre 2027, une facture PDF envoyée par email ne sera plus valide en B2B France (amende jusqu'à 50 €/facture, CGI art. 1737 III). L'obligation de réception via une PA est déjà active depuis septembre 2026.",
      action: `Plan d'action rapide : activez ${top1Str} pour obtenir votre adresse de réception PA immédiatement sans changer de banque.`,
    };
  }

  if (toolId === "sage" || toolId === "ebp" || toolId === "cegid") {
    const names: Record<"sage" | "ebp" | "cegid", string> = {
      sage: "Sage",
      ebp: "EBP",
      cegid: "Cegid",
    };
    return {
      toolId,
      toolLabel,
      tone: "blue",
      badge: "Éditeur historique PA · Vérifier surcoût",
      headline: `${names[toolId]} dispose de briques PA DGFiP — vérifiez le coût réel d'activation`,
      detail:
        "Ces éditeurs historiques sont immatriculés PA, mais l'activation Factur-X impose souvent une montée de version, un contrat de maintenance annuel ou des packs de flux facturés par volume.",
      action: `Avant de renouveler, comparez votre devis ${names[toolId]} avec ${top1Str} ci-dessous (migration FEC / fichier clients en quelques minutes).`,
    };
  }

  if (toolId === "other_non_pa") {
    return {
      toolId,
      toolLabel,
      tone: "amber",
      badge: "Statut PA à vérifier",
      headline: "Vérifiez que votre logiciel figure au registre officiel DGFiP (impots.gouv.fr)",
      detail:
        "Un simple éditeur de PDF en ligne (ex. Facture.net gratuit ou outil étranger non raccordé) ne peut pas transmettre vos e-factures au réseau PA ni déclarer votre e-reporting B2C.",
      action: `Si votre éditeur n'annonce pas une PA immatriculée, basculez votre catalogue clients vers ${top1Str} avant l'échéance de septembre 2027.`,
    };
  }

  const platform = PLATFORM_MAP[toolId];
  if (platform) {
    if (platform.paStatus === "PA_IMMATRICULEE" && platform.dgfipRegistrationDate) {
      const reg = formatFrDate(platform.dgfipRegistrationDate);
      const isAlreadyTop1 = top1 && top1.platform.id === platform.id;
      return {
        toolId,
        toolLabel: platform.name,
        tone: "emerald",
        badge: `Déjà PA DGFiP (${reg})`,
        headline: `${platform.name} est déjà une Plateforme Agréée officielle — aucune migration imposée`,
        detail: `Immatriculée au registre DGFiP le ${reg} (${platform.dgfipRegistryName}), votre solution couvre nativement la réception 2026 et l'émission Factur-X 2027.`,
        action: isAlreadyTop1
          ? `Bonne nouvelle : ${platform.name} est déjà le n°1 recommandé pour votre profil — activez simplement votre réception PA dans vos paramètres.`
          : `Vérifiez toutefois si votre palier ${platform.name} reste compétitif face à ${top1Str} (n°1 pour vos critères actuels).`,
      };
    }

    return {
      toolId,
      toolLabel: platform.name,
      tone: "blue",
      badge: "Solution Compatible · via PA",
      headline: `${platform.name} assure la conformité 2027 via une Plateforme Agréée partenaire`,
      detail: `${platform.partnerPaNote ?? "Raccordé à une PA immatriculée DGFiP"}. Vous n'êtes pas obligé de migrer si votre flux actuel vous satisfait.`,
      action: `Comparez le coût annuel de ${platform.name} avec les PA directes immatriculées de votre Top 3 (dont ${top1Str}).`,
    };
  }

  return null;
}
