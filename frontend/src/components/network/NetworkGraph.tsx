import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import { NetworkEdge, NetworkNode } from '../../types';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Search, X } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface NetworkGraphProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  height?: string;
  onNodeSelect?: (node: NetworkNode | null) => void;
  selectedMetric?: 'degree' | 'betweenness' | 'closeness' | 'eigenvector';
}

const COMMUNITY_PALETTE = [
  '#14b8a6', // Teal
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#6366f1', // Indigo
  '#f97316', // Orange
  '#06b6d4', // Cyan
  '#e11d48', // Rose
];

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  nodes,
  edges,
  height = '580px',
  onNodeSelect,
  selectedMetric = 'degree',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!containerRef.current || nodes.length === 0) return;

    // Build Cytoscape elements
    const elements: cytoscape.ElementDefinition[] = [];

    // Map max metric for scaling node size
    const maxDegree = Math.max(...nodes.map(n => n.degree), 1);

    nodes.forEach(n => {
      const commColor = COMMUNITY_PALETTE[n.community_id % COMMUNITY_PALETTE.length];
      const nodeSize = Math.max(18, Math.min(60, 20 + (n.degree / maxDegree) * 40));

      elements.push({
        group: 'nodes',
        data: {
          id: n.id,
          label: n.label,
          degree: n.degree,
          community_id: n.community_id,
          color: commColor,
          size: nodeSize,
          raw: n,
        },
      });
    });

    edges.forEach((e, idx) => {
      elements.push({
        group: 'edges',
        data: {
          id: `e_${idx}_${e.source}_${e.target}`,
          source: e.source,
          target: e.target,
          weight: e.weight,
        },
      });
    });

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            'label': 'data(label)',
            'width': 'data(size)',
            'height': 'data(size)',
            'color': '#f1f5f9',
            'font-size': '10px',
            'font-family': 'Inter, sans-serif',
            'text-valign': 'bottom',
            'text-margin-y': 4,
            'text-background-color': '#0f172a',
            'text-background-opacity': 0.75,
            'text-background-padding': '2px',
            'text-background-shape': 'roundrectangle',
            'border-width': 2,
            'border-color': '#ffffff',
            'border-opacity': 0.3,
            'transition-property': 'background-color, border-color, width, height',
            'transition-duration': 0.2,
          },
        },
        {
          selector: 'node:selected',
          style: {
            'border-width': 4,
            'border-color': '#ffffff',
            'border-opacity': 1,
            'text-background-opacity': 1,
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 'mapData(weight, 1, 10, 1.2, 5)',
            'line-color': '#334155',
            'opacity': 0.45,
            'curve-style': 'bezier',
          },
        },
        {
          selector: 'edge.highlighted',
          style: {
            'line-color': '#2dd4bf',
            'opacity': 0.9,
            'width': 3,
          },
        },
        {
          selector: 'node.highlighted',
          style: {
            'border-color': '#2dd4bf',
            'border-width': 4,
            'border-opacity': 1,
          },
        },
        {
          selector: 'node.dimmed',
          style: {
            'opacity': 0.25,
          },
        },
        {
          selector: 'edge.dimmed',
          style: {
            'opacity': 0.08,
          },
        },
      ],
      layout: {
        name: 'cose',
        animate: false,
        randomize: false,
        componentSpacing: 100,
        nodeOverlap: 20,
        idealEdgeLength: () => 65,
        edgeElasticity: () => 100,
        nestingFactor: 5,
        gravity: 80,
        numIter: 400,
        initialTemp: 200,
      },
      minZoom: 0.15,
      maxZoom: 3.5,
      wheelSensitivity: 0.35,
    });

    // Node click handler
    cy.on('tap', 'node', function (evt) {
      const node = evt.target;
      const rawData = node.data('raw') as NetworkNode;
      setSelectedNode(rawData);
      if (onNodeSelect) onNodeSelect(rawData);

      // Highlight neighbors
      cy.elements().removeClass('highlighted dimmed');
      const neighborhood = node.neighborhood().add(node);
      cy.elements().difference(neighborhood).addClass('dimmed');
      neighborhood.addClass('highlighted');
    });

    // Background click handler to clear highlights
    cy.on('tap', function (evt) {
      if (evt.target === cy) {
        cy.elements().removeClass('highlighted dimmed');
        setSelectedNode(null);
        if (onNodeSelect) onNodeSelect(null);
      }
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, [nodes, edges, selectedMetric]);

  // Handle author search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cyRef.current || !searchQuery.trim()) return;

    const cy = cyRef.current;
    const matched = cy.nodes().filter(n =>
      n.data('label').toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (matched.length > 0) {
      const target = matched.first();
      cy.animate({
        center: { eles: target },
        zoom: 1.4,
        duration: 500,
      });
      target.select();
      const raw = target.data('raw') as NetworkNode;
      setSelectedNode(raw);
      if (onNodeSelect) onNodeSelect(raw);
    }
  };

  const handleZoomIn = () => cyRef.current?.zoom(cyRef.current.zoom() * 1.3);
  const handleZoomOut = () => cyRef.current?.zoom(cyRef.current.zoom() / 1.3);
  const handleReset = () => cyRef.current?.fit(undefined, 40);

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80 transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : ''
      }`}
      style={{ height: isFullscreen ? '100vh' : height }}
    >
      {/* Network Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Search Bar */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            placeholder="Search author in graph..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-56 pl-8 pr-3 py-1.5 text-xs bg-slate-900/90 border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:border-teal-500 backdrop-blur-md shadow-lg"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </form>
      </div>

      {/* Floating Toolbar */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/80 rounded-lg p-1 shadow-lg backdrop-blur-md">
        <button
          onClick={handleZoomIn}
          title="Zoom In"
          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom Out"
          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          title="Reset View"
          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          title="Toggle Fullscreen"
          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Graph Legend / Quick Stats */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2 text-[11px] text-slate-300 flex items-center gap-4 backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block"></span>
          Nodes: {nodes.length}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-slate-500 inline-block"></span>
          Edges: {edges.length}
        </span>
        <span className="text-slate-400">Scroll to zoom • Drag to pan</span>
      </div>

      {/* Selected Node Details Drawer */}
      {selectedNode && (
        <div className="absolute bottom-4 right-4 z-20 w-80 bg-slate-900/95 border border-slate-700/80 rounded-xl p-4 shadow-2xl backdrop-blur-md text-xs">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{selectedNode.label}</h4>
              {selectedNode.affiliation && (
                <p className="text-[11px] text-slate-400 mt-0.5">{selectedNode.affiliation}</p>
              )}
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 my-2">
            <Badge variant="teal">Community {selectedNode.community_id}</Badge>
            {selectedNode.topsis_rank && (
              <Badge variant="amber">TOPSIS Rank #{selectedNode.topsis_rank}</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-slate-800">
            <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Degree Centrality</span>
              <span className="font-semibold text-slate-200">
                {selectedNode.degree_centrality.toFixed(4)}
              </span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Betweenness</span>
              <span className="font-semibold text-slate-200">
                {selectedNode.betweenness_centrality.toFixed(4)}
              </span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Closeness</span>
              <span className="font-semibold text-slate-200">
                {selectedNode.closeness_centrality.toFixed(4)}
              </span>
            </div>
            <div className="bg-slate-950/60 p-2 rounded border border-slate-800/80">
              <span className="text-[10px] text-slate-400 block">Eigenvector</span>
              <span className="font-semibold text-slate-200">
                {selectedNode.eigenvector_centrality.toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
