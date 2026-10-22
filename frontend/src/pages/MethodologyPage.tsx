import React from 'react';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { BookOpen, CheckCircle2, AlertTriangle, HelpCircle, Layers, ShieldCheck } from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  const comparisonItems = [
    {
      dimension: 'Data Source & Coverage',
      paperMethod: 'Web of Science (WoS) Core Collection (Proprietary subscription, thousands of records)',
      prototypeMethod: 'OpenAlex CC0 Public API (Real research data) + Illustrative Curated Sample Dataset',
      status: 'Methodologically Aligned; Source Corpus Differs',
      verifiable: 'Reproducible workflow; exact paper numbers require proprietary WoS export.',
    },
    {
      dimension: 'Co-authorship Graph',
      paperMethod: 'Undirected network where nodes represent authors and edges represent shared publications',
      prototypeMethod: 'NetworkX undirected weighted graph G=(V,E) where edge weight = co-authored paper count',
      status: 'Exact Algorithmic Replication',
      verifiable: 'Yes. Topology algorithms follow deterministic mathematical standards.',
    },
    {
      dimension: 'SNA Centrality Measures',
      paperMethod: 'Degree, Betweenness, Closeness, and Eigenvector centralities',
      prototypeMethod: 'NetworkX degree_centrality, betweenness_centrality, closeness_centrality, and eigenvector_centrality (with Katz fallback)',
      status: 'Exact Algorithmic Replication',
      verifiable: 'Yes. Centrality formulas match academic definitions identically.',
    },
    {
      dimension: 'Community Detection',
      paperMethod: 'Louvain modularity optimization algorithm identifying collaborative research clusters',
      prototypeMethod: 'Louvain modularity clustering (nx.community.louvain_communities) with explicit modularity Q score calculation',
      status: 'Exact Algorithmic Replication',
      verifiable: 'Yes. Partitions graph into clusters optimizing modularity.',
    },
    {
      dimension: 'Keyword Co-occurrence',
      paperMethod: 'Co-occurrence network of author-provided keywords and high-frequency terms',
      prototypeMethod: 'Normalized keyword co-occurrence matrix, pair frequency weights, and thematic cluster visualization',
      status: 'Exact Algorithmic Replication',
      verifiable: 'Yes. Traces conceptual convergence across literature.',
    },
    {
      dimension: 'TOPSIS Author Ranking',
      paperMethod: 'Technique for Order Preference by Similarity to Ideal Solution ranking key authors on network metrics',
      prototypeMethod: 'Vector-normalized TOPSIS on network centrality measures with configurable weights and full intermediate calculation matrix',
      status: 'Exact Algorithmic Replication',
      verifiable: 'Yes. Mathematical vector normalization and Euclidean distance formulas implemented identically.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Base-Paper Methodology Comparison</h1>
        <p className="text-xs text-slate-400 mt-1">
          Rigorous comparison of Maghsoudi et al. (2023) research methodology versus this software prototype replication.
        </p>
      </div>

      {/* Scientific Integrity Statement */}
      <Card className="bg-slate-900/60 border-slate-800 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2 text-xs text-slate-300">
            <h3 className="text-sm font-bold text-white">Scientific Replication & Scope Declaration</h3>
            <p className="leading-relaxed">
              This application is an academic software prototype engineered to replicate the analytical pipeline of:
            </p>
            <p className="font-semibold text-teal-300 italic">
              "Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration"
              by Mehrdad Maghsoudi, Motahareh Kamrani Shahri, Mehrdad Agha Mohammad Ali Kermani, and Rahim Khanizad.
            </p>
            <p className="leading-relaxed text-slate-400">
              Because the original Web of Science export is subject to proprietary publisher licensing and cannot be redistributed
              publicly, numerical results (author counts, centrality scores, and TOPSIS rankings) computed by this software
              reflect whichever bibliographic dataset is currently loaded (such as OpenAlex or our sample dataset). The software
              faithfully reproduces the <b>exact mathematical algorithms</b>, not an unverified claim of identical historical numbers.
            </p>
          </div>
        </div>
      </Card>

      {/* Methodological Matrix Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white">Methodological Dimension Comparison Matrix</h3>
          <p className="text-xs text-slate-400">Detailed breakdown of methods in the paper versus prototype implementation</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-800 bg-slate-900">
              <tr>
                <th className="py-3 px-4 w-44">Dimension</th>
                <th className="py-3 px-4">Base Paper Method</th>
                <th className="py-3 px-4">Prototype Implementation</th>
                <th className="py-3 px-4 w-44">Replication Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {comparisonItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4 font-semibold text-teal-400">{item.dimension}</td>
                  <td className="py-3.5 px-4 text-slate-300 leading-relaxed">{item.paperMethod}</td>
                  <td className="py-3.5 px-4 text-slate-200 leading-relaxed">{item.prototypeMethod}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={item.status.includes('Exact') ? 'teal' : 'amber'} size="sm">
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Limitations and Future Work */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Analytical Limitations" subtitle="Known bounds of automated bibliographic SNA" />
          <ul className="space-y-2 text-xs text-slate-400 list-disc pl-4 leading-relaxed">
            <li>
              <b>Author Name Ambiguity:</b> Homonyms and variant spellings (e.g. initials vs full first names) can occasionally split or merge scholar identities unless persistent identifiers (ORCID/OpenAlex IDs) are available.
            </li>
            <li>
              <b>Database Scope:</b> Different indexing services (Web of Science vs Scopus vs OpenAlex) index varying conference proceedings and journal sets.
            </li>
            <li>
              <b>Temporal Dynamics:</b> Static co-authorship graphs aggregate collaborations over multi-year windows; year-range filtering partially mitigates this by isolating specific historical periods.
            </li>
          </ul>
        </Card>

        <Card>
          <CardHeader title="Methodological Safeguards" subtitle="Practices implemented for research validity" />
          <ul className="space-y-2 text-xs text-slate-400 list-disc pl-4 leading-relaxed">
            <li>
              <b>Full Intermediate Matrix:</b> TOPSIS displays vector normalization, weighted values, and separation distances to prevent black-box rankings.
            </li>
            <li>
              <b>Convergence Transparency:</b> If eigenvector centrality encounters disconnected subgraphs, Katz centrality or normalized degree fallbacks are explicitly documented in metadata.
            </li>
            <li>
              <b>Local Grounded AI:</b> The research assistant strictly cites computed graph metrics and disclaims any unavailable data points.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
