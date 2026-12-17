"use client";

import React from "react";
import {
  ReactFlow,
  Background,
  Node,
  Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const NODES: Node[] = [
  {
    id: "1",
    position: { x: 10, y: 65 },
    data: { label: "1. Founder Input & Docs\n(PDF, PPTX, XLSX, Notes)" },
    style: {
      background: "#ffffff",
      color: "#09090b",
      border: "1px solid #18181b",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 600,
      padding: 10,
      width: 175,
      textAlign: "center",
    },
  },
  {
    id: "2",
    position: { x: 220, y: 65 },
    data: { label: "2. Local Evidence Retriever\n(TF-IDF + Injection Guard)" },
    style: {
      background: "#fafafa",
      color: "#09090b",
      border: "1px solid #d4d4d8",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 600,
      padding: 10,
      width: 185,
      textAlign: "center",
    },
  },
  {
    id: "3",
    position: { x: 440, y: 15 },
    data: { label: "3A. Free Open-Weight AI\n(Ollama: Mistral / Qwen)" },
    style: {
      background: "#09090b",
      color: "#ffffff",
      border: "1px solid #09090b",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 600,
      padding: 10,
      width: 180,
      textAlign: "center",
    },
  },
  {
    id: "4",
    position: { x: 440, y: 120 },
    data: { label: "3B. Deterministic Python\n(Unit-Economics Math)" },
    style: {
      background: "#ffffff",
      color: "#09090b",
      border: "1px dashed #18181b",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 600,
      padding: 10,
      width: 180,
      textAlign: "center",
    },
  },
  {
    id: "5",
    position: { x: 660, y: 65 },
    data: { label: "4. Human Checkpoint\n(You Challenge & Decide)" },
    style: {
      background: "#09090b",
      color: "#ffffff",
      border: "2px solid #09090b",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 700,
      padding: 10,
      width: 185,
      textAlign: "center",
    },
  },
];

const EDGES: Edge[] = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    animated: true,
    style: { stroke: "#18181b", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" },
  },
  {
    id: "e2-3",
    source: "2",
    target: "3",
    animated: true,
    style: { stroke: "#18181b", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" },
  },
  {
    id: "e2-4",
    source: "2",
    target: "4",
    style: { stroke: "#52525b", strokeWidth: 1.5, strokeDasharray: "4 4" },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#52525b" },
  },
  {
    id: "e3-5",
    source: "3",
    target: "5",
    animated: true,
    style: { stroke: "#18181b", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" },
  },
  {
    id: "e4-5",
    source: "4",
    target: "5",
    style: { stroke: "#18181b", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#18181b" },
  },
];

export default function ArchitectureFlow() {
  return (
    <div className="h-64 w-full border border-zinc-200 rounded-xl bg-white overflow-hidden">
      <ReactFlow
        nodes={NODES}
        edges={EDGES}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        zoomOnScroll={false}
        panOnDrag={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e4e4e7" gap={18} />
      </ReactFlow>
    </div>
  );
}
