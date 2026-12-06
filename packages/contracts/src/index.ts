import type { DimensionId } from './generated.js';
import { DIMENSION_NAMES_FROM_CATALOG } from './dimension-catalog.js';

/** 六维名称的统一来源；由 dimension-catalog.ts 派生，保持导出签名不变。 */
export const DIMENSION_NAMES: Readonly<Record<DimensionId, string>> = DIMENSION_NAMES_FROM_CATALOG;
export function dimensionName(id: string): string {
  return Object.hasOwn(DIMENSION_NAMES, id) ? DIMENSION_NAMES[id as DimensionId] : id;
}

// --- Dimension Catalog API (UXQ-IMP-01-01) ---
export { DIMENSION_CATALOG, getDimension, listDimensions } from './dimension-catalog.js';
export type { DimensionDescriptor } from './dimension-catalog.js';
export type * from './generated.js';
export type { ContractName } from './registry.js';
export {
  SCHEMA_VERSION,
  contractNames,
  contractEnum,
  defaultProfile,
  getSchemaSource,
  getContractSchema,
  isRelativeArtifactPath,
  parseContract,
  validateSchemaRegistry,
  validateEvaluation,
} from './registry.js';
export {
  planDigest,
  verificationDigest,
  ruleMetricIds,
  assertPlanSteps,
  assertMetricValue,
  isEvidenceUsable,
  assertLocalInvariants,
} from './invariants.js';
export {
  assertPolicy,
  assertCoverage,
  assertMetricDefinition,
  assertDefinition,
  assertProfile,
} from './invariants.js';
export {
  canTransitionRun,
  canTransitionStep,
  canTransitionVerification,
  transitionRun,
  transitionStep,
} from './transitions.js';
export type { RunCommand, StepCommand } from './transitions.js';
export { migrateLegacy, legacyBridgeSchema } from './migrations.js';
export type { LegacyContractName } from './migrations.js';
export {
  SUPPORTED_ACTIONS,
  SUPPORTED_STEP_KINDS,
  SUPPORTED_EXTRACTORS,
  SUPPORTED_CONDITIONS,
  UNSUPPORTED_CONDITIONS,
  SUPPORTED_AGGREGATIONS,
  KNOWN_LIMITATIONS,
  EXTRACTOR_LIMITATIONS,
  buildCapabilityCatalog,
} from './capabilities.js';
export type {
  SupportedAction,
  SupportedStepKind,
  SupportedExtractor,
  SupportedCondition,
  SupportedAggregation,
  CapabilityCatalog,
} from './capabilities.js';
