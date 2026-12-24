import type { DiagramKind } from '../../types/tutor';
import {
  ControlDataPlaneDiagram,
  ServicePrincipalFlowDiagram,
  SparkArchitectureDiagram,
} from './ArchitectureDiagrams';
import {
  AutoLoaderFlowDiagram,
  DeltaTimeTravelDiagram,
  LakehouseComparisonChart,
  MagicCommandsSwitchboard,
  OptimizeZOrderChart,
} from './DataDiagrams';

interface DiagramViewProps {
  kind: DiagramKind;
}

export function DiagramView({ kind }: DiagramViewProps) {
  switch (kind) {
    case 'spark-architecture':
      return <SparkArchitectureDiagram />;
    case 'control-data-plane':
      return <ControlDataPlaneDiagram />;
    case 'lakehouse-comparison':
      return <LakehouseComparisonChart />;
    case 'adls-service-principal':
      return <ServicePrincipalFlowDiagram />;
    case 'magic-commands':
      return <MagicCommandsSwitchboard />;
    case 'autoloader-flow':
      return <AutoLoaderFlowDiagram />;
    case 'delta-time-travel':
      return <DeltaTimeTravelDiagram />;
    case 'optimize-zorder':
      return <OptimizeZOrderChart />;
  }
}
