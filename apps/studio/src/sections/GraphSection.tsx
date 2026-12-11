import { StudioSectionErrorBoundary } from "../components/StudioSectionErrorBoundary";
import { MapRoomRoleLegendBadge } from "../components/MapRoomRoleBadge";
import { WorldMapFlow } from "../components/WorldMapFlow";
import { useStudioUi } from "../studioLocale";

export function GraphSection() {
  const ui = useStudioUi();

  return (
    <div className="studio-workspace-inner studio-map-section">
      <h2>{ui.sections.graph.title}</h2>
      <p className="studio-lead">{ui.sections.graph.lead}</p>

      <div className="graph-legend panel">
        <span className="graph-legend-item">
          <span className="graph-swatch room" /> {ui.sections.graph.legend.location}
        </span>
        <MapRoomRoleLegendBadge role="entry" label={ui.sections.graph.legend.roleEntry} />
        <MapRoomRoleLegendBadge role="hospital" label={ui.sections.graph.legend.roleHospital} />
        <span className="graph-legend-item">
          <span className="graph-swatch object" /> {ui.sections.graph.legend.object}
        </span>
        <span className="graph-legend-item">
          <span className="graph-swatch item" /> {ui.sections.graph.legend.item}
        </span>
        <span className="graph-legend-item">
          <span className="graph-swatch monster" /> {ui.sections.graph.legend.monster}
        </span>
        <span className="graph-legend-item">
          <span className="graph-edge-sample contains" /> {ui.sections.graph.legend.contains}
        </span>
        <span className="graph-legend-item">
          <span className="graph-edge-sample grants" /> {ui.sections.graph.legend.grantsItem}
        </span>
        <span className="graph-legend-item">
          <span className="graph-edge-sample blocks" /> {ui.sections.graph.legend.blocksEntry}
        </span>
        <span className="graph-legend-item">
          <span className="graph-edge-sample random" /> {ui.sections.graph.legend.randomEncounter}
        </span>
        <span className="graph-legend-item">
          <span className="graph-edge-sample passage" /> {ui.sections.graph.legend.passage}
        </span>
      </div>

      <StudioSectionErrorBoundary sectionName={ui.sections.graph.title}>
        <WorldMapFlow />
      </StudioSectionErrorBoundary>
    </div>
  );
}