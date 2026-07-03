"use client";

import { useEffect, useRef, useState } from "react";
import cytoscape, { type Core, type NodeSingular, type EdgeSingular } from "cytoscape";
// @ts-expect-error -- no bundled types for this layout extension
import fcose from "cytoscape-fcose";
import type { Entity, GraphData } from "@/lib/types";
import { ENTITY_STYLE, RELATIONSHIP_LABEL, confidenceColor } from "@/lib/entityStyle";

cytoscape.use(fcose);

interface GraphCanvasProps {
  data: GraphData;
  onSelectEntity?: (entity: Entity | null) => void;
  layoutName?: "fcose" | "circle" | "grid" | "concentric";
}

export default function GraphCanvas({ data, onSelectEntity, layoutName = "fcose" }: GraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [hoveredEdgeLabel, setHoveredEdgeLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = [
      ...data.nodes.map((node) => ({
        data: {
          id: node.id,
          label: node.label,
          entityType: node.entity_type,
          raw: node,
        },
      })),
      ...data.edges.map((edge) => ({
        data: {
          id: edge.id,
          source: edge.source_entity_id,
          target: edge.target_entity_id,
          relType: edge.relationship_type,
          confidence: edge.confidence,
          raw: edge,
        },
      })),
    ];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: "node",
          style: {
            "background-color": (ele: NodeSingular) =>
              ENTITY_STYLE[ele.data("entityType") as keyof typeof ENTITY_STYLE]?.color ?? "#8b95a1",
            label: "data(label)",
            color: "#e4e7eb",
            "font-size": "11px",
            "font-family": "var(--font-sans)",
            "text-valign": "bottom",
            "text-margin-y": 8,
            width: 34,
            height: 34,
            "border-width": 2,
            "border-color": "#0d0f11",
            "transition-property": "background-color, border-color, width, height",
            "transition-duration": 120,
          },
        },
        {
          selector: "node:selected",
          style: {
            "border-width": 3,
            "border-color": "#ff8a3d",
            width: 42,
            height: 42,
          },
        },
        {
          selector: "edge",
          style: {
            width: 1.6,
            "line-color": (ele: EdgeSingular) => confidenceColor(ele.data("confidence") ?? 100),
            "target-arrow-color": (ele: EdgeSingular) => confidenceColor(ele.data("confidence") ?? 100),
            "target-arrow-shape": "triangle",
            "arrow-scale": 0.8,
            "curve-style": "bezier",
            opacity: 0.75,
          },
        },
        {
          selector: "edge:selected",
          style: {
            width: 3,
            opacity: 1,
          },
        },
      ],
      layout: { name: "preset" },
      wheelSensitivity: 0.25,
      minZoom: 0.2,
      maxZoom: 3,
    });

    const layoutOptions: Record<string, unknown> = {
      name: layoutName,
      animate: true,
      animationDuration: 400,
      ...(layoutName === "fcose" ? { quality: "default", nodeRepulsion: 8000 } : {}),
    };
    cy.layout(layoutOptions as unknown as cytoscape.LayoutOptions).run();

    cy.on("tap", "node", (evt) => {
      onSelectEntity?.(evt.target.data("raw"));
    });

    cy.on("tap", (evt) => {
      if (evt.target === cy) {
        onSelectEntity?.(null);
      }
    });

    cy.on("mouseover", "edge", (evt) => {
      const relType = evt.target.data("relType");
      const confidence = evt.target.data("confidence");
      setHoveredEdgeLabel(`${RELATIONSHIP_LABEL[relType as keyof typeof RELATIONSHIP_LABEL] ?? relType} · ${confidence}%`);
    });
    cy.on("mouseout", "edge", () => setHoveredEdgeLabel(null));

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, [data, layoutName, onSelectEntity]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      {hoveredEdgeLabel && (
        <div className="pointer-events-none absolute left-3 top-3 rounded border border-border bg-surface-raised px-2 py-1 text-xs font-mono text-muted shadow-lg">
          {hoveredEdgeLabel}
        </div>
      )}
      {data.nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-sm text-muted">No entities yet — add one to begin mapping this case.</p>
        </div>
      )}
    </div>
  );
}
