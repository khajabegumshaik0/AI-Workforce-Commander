from datetime import datetime, timezone
import os
from typing import Any, Dict, List
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

def generate_pdf_report(
    output_pdf_path: str,
    dataset_info: Dict[str, Any],
    network_stats: Dict[str, Any],
    top_centrality: Dict[str, List[Dict[str, Any]]],
    communities_info: Dict[str, Any],
    topsis_results: Dict[str, Any],
    keywords_info: Dict[str, Any],
    ai_narrative: str | None = None
) -> str:
    """
    Generates a research report in PDF format with tables, statistics, and methodology notes.
    """
    os.makedirs(os.path.dirname(os.path.abspath(output_pdf_path)), exist_ok=True)

    doc = SimpleDocTemplate(
        output_pdf_path,
        pagesize=letter,
        rightMargin=45,
        leftMargin=45,
        topMargin=45,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()
    
    # Custom academic styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0f172a')
    )
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#0d9488')
    )
    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=17,
        textColor=colors.HexColor('#1e293b'),
        spaceBefore=14,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor('#334155')
    )
    callout_style = ParagraphStyle(
        'Callout_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor('#475569')
    )

    story = []

    # Title & Header
    story.append(Paragraph("AI Workforce Commander — Research Analysis Report", title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Base-Paper Analytical Replication: Co-Authorship SNA, Communities & TOPSIS Ranking", subtitle_style))
    story.append(Spacer(1, 8))
    story.append(Paragraph(f"<b>Generated:</b> {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')} &nbsp;|&nbsp; <b>Reproducibility Standard:</b> v1.0", callout_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0d9488"), spaceBefore=8, spaceAfter=14))

    # 1. Dataset Provenance & Preprocessing Decisions
    story.append(Paragraph("1. Dataset Provenance & Scope", h1_style))
    dataset_summary = (
        f"<b>Dataset Name:</b> {dataset_info.get('name', 'N/A')}<br/>"
        f"<b>Source:</b> {dataset_info.get('source', 'Bibliographic Export')}<br/>"
        f"<b>Total Publications:</b> {dataset_info.get('row_count', 'N/A')} &nbsp;|&nbsp; "
        f"<b>Unique Authors:</b> {dataset_info.get('unique_authors_count', 'N/A')} &nbsp;|&nbsp; "
        f"<b>Year Range:</b> {dataset_info.get('year_min', '')} – {dataset_info.get('year_max', '')}<br/>"
        f"<b>Checksum (SHA-256):</b> <font face='Courier'>{dataset_info.get('checksum', 'N/A')[:24]}...</font><br/>"
        f"<b>Provenance Note:</b> {dataset_info.get('license', 'Documented metadata under fair research replication terms.')}"
    )
    story.append(Paragraph(dataset_summary, body_style))
    story.append(Spacer(1, 10))

    # 2. Co-authorship Network Metrics Table
    story.append(Paragraph("2. Co-Authorship Network Topological Metrics", h1_style))
    net_table_data = [
        ["Metric", "Value", "Metric", "Value"],
        ["Unique Authors (|V|)", str(network_stats.get("unique_authors", 0)), "Collaboration Edges (|E|)", str(network_stats.get("collaboration_edges", 0))],
        ["Network Density", f"{network_stats.get('density', 0.0):.5f}", "Average Degree", f"{network_stats.get('avg_degree', 0.0):.3f}"],
        ["Connected Components", str(network_stats.get("connected_components", 0)), "Largest Component Size", str(network_stats.get("largest_component_size", 0))],
        ["Avg Clustering Coeff", f"{network_stats.get('avg_clustering_coefficient', 0.0):.4f}", "Isolated Authors", str(network_stats.get("isolated_nodes", 0))]
    ]
    t_net = Table(net_table_data, colWidths=[1.8*inch, 1.2*inch, 1.8*inch, 1.2*inch])
    t_net.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f172a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8.5),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f8fafc'), colors.white]),
        ('ALIGN', (1, 1), (1, -1), 'CENTER'),
        ('ALIGN', (3, 1), (3, -1), 'CENTER'),
    ]))
    story.append(t_net)
    story.append(Spacer(1, 12))

    # 3. Social Network Centrality Measures
    story.append(Paragraph("3. Leading Authors Across Centrality Dimensions", h1_style))
    story.append(Paragraph(
        "Centrality measures capture distinct forms of structural prestige: Degree reflects prolific direct collaboration; "
        "Betweenness highlights gatekeepers and knowledge brokers; Closeness reveals systemic proximity; and Eigenvector reflects connection to influential scholars.",
        body_style
    ))
    story.append(Spacer(1, 6))

    top_authors = top_centrality.get("rankings", [])[:8]
    if top_authors:
        cent_data = [["Rank", "Author", "Degree", "Betweenness", "Closeness", "Eigenvector"]]
        for i, a in enumerate(top_authors, start=1):
            cent_data.append([
                str(i),
                a.get("author", "")[:24],
                f"{a.get('degree', 0.0):.4f}",
                f"{a.get('betweenness', 0.0):.4f}",
                f"{a.get('closeness', 0.0):.4f}",
                f"{a.get('eigenvector', 0.0):.4f}"
            ])
        t_cent = Table(cent_data, colWidths=[0.6*inch, 2.2*inch, 0.8*inch, 0.9*inch, 0.8*inch, 0.9*inch])
        t_cent.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e293b')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f1f5f9'), colors.white]),
        ]))
        story.append(t_cent)
    story.append(Spacer(1, 12))

    # 4. TOPSIS Multi-Criteria Author Rankings
    story.append(Paragraph("4. TOPSIS Multi-Criteria Author Ranking", h1_style))
    story.append(Paragraph(
        "Authors ranked using vector-normalized TOPSIS on network centrality measures. "
        "The Closeness Coefficient (C_i) indicates relative proximity to the ideal positive benchmark.",
        body_style
    ))
    story.append(Spacer(1, 6))

    topsis_ranks = topsis_results.get("rankings", [])[:8]
    if topsis_ranks:
        topsis_data = [["Rank", "Author", "Closeness (C_i)", "Distance S+", "Distance S-"]]
        for row in topsis_ranks:
            topsis_data.append([
                str(row.get("rank", "")),
                row.get("author", "")[:28],
                f"{row.get('closeness_score', 0.0):.4f}",
                f"{row.get('distance_to_ideal_best', 0.0):.4f}",
                f"{row.get('distance_to_ideal_worst', 0.0):.4f}"
            ])
        t_topsis = Table(topsis_data, colWidths=[0.6*inch, 2.6*inch, 1.2*inch, 1.0*inch, 1.0*inch])
        t_topsis.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f766e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f0fdfa'), colors.white]),
        ]))
        story.append(t_topsis)
    story.append(Spacer(1, 12))

    # 5. Community Detection & Keywords
    story.append(Paragraph("5. Structural Communities & Core Keywords", h1_style))
    comm_summary = (
        f"<b>Community Detection Algorithm:</b> Louvain Modularity Optimization<br/>"
        f"<b>Calculated Modularity (Q):</b> {communities_info.get('modularity', 0.0):.4f} across {communities_info.get('community_count', 0)} detected clusters.<br/>"
        f"<b>Top Frequent Keywords:</b> " +
        ", ".join([f"{k['keyword']} ({k['frequency']})" for k in keywords_info.get("frequent_keywords", [])[:8]])
    )
    story.append(Paragraph(comm_summary, body_style))
    story.append(Spacer(1, 10))

    # 6. Interpretive Research Narrative
    if ai_narrative:
        story.append(Paragraph("6. Research Findings Narrative & Synthesis", h1_style))
        story.append(Paragraph("<i>Note: The following narrative provides qualitative interpretation grounded in calculated network facts.</i>", callout_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph(ai_narrative.replace("\n", "<br/>"), body_style))
        story.append(Spacer(1, 10))

    # 7. Reproducibility & Scientific Disclaimer
    story.append(Paragraph("7. Limitations & Reproducibility Statement", h1_style))
    disclaimer = (
        "<b>Notice of Scientific Replication:</b> This report was generated by the AI Workforce Commander Prototype replicating the methods of "
        "Maghsoudi et al. (2023). All calculations (NetworkX graph topology, Louvain modularity, vector-normalized TOPSIS) are mathematically deterministic. "
        "Numerical outputs reflect the specific input bibliographic dataset and should not be asserted as an identical reproduction of the proprietary "
        "Web of Science dataset without verifying raw source records and disambiguation parameters."
    )
    story.append(Paragraph(disclaimer, callout_style))

    doc.build(story)
    return output_pdf_path
