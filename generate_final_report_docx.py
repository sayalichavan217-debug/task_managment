import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def generate_full_report():
    doc = docx.Document()

    # Configure 1-inch standard page margins
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)

    # Set default normal style
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(12)
    normal_style.font.color.rgb = RGBColor(0x11, 0x18, 0x27)

    # Helper functions for XML styling
    def set_cell_background(cell, fill_hex):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_margins(cell, top=140, bottom=140, left=180, right=180):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(
            f'<w:tcMar {nsdecls("w")}>'
            f'<w:top w:w="{top}" w:type="dxa"/>'
            f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
            f'<w:left w:w="{left}" w:type="dxa"/>'
            f'<w:right w:w="{right}" w:type="dxa"/>'
            f'</w:tcMar>'
        )
        tcPr.append(tcMar)

    def set_table_borders(table, color="CBD5E1", sz="4", val="single"):
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:left w:val="none"/>'
            f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:right w:val="none"/>'
            f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'<w:insideV w:val="none"/>'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)

    def add_chapter_heading(number_and_title):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(8)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(number_and_title)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(15)
        run.font.color.rgb = RGBColor(0x0A, 0x25, 0x40) # Deep Navy

    def add_section_heading(title):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(title)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(13)
        run.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

    def add_body_p(text, bold_prefix=None, space_after=6, italic=False):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.line_spacing = 1.18
        p.paragraph_format.space_after = Pt(space_after)
        if bold_prefix:
            r_b = p.add_run(bold_prefix)
            r_b.bold = True
            r_b.font.name = 'Times New Roman'
            r_b.font.size = Pt(12)
            r_b.font.color.rgb = RGBColor(0x11, 0x18, 0x27)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(12)
        r.italic = italic
        r.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)
        return p

    def add_bullet_item(prefix, text):
        p = doc.add_paragraph(style='List Bullet')
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.15
        if prefix:
            r_b = p.add_run(prefix + " ")
            r_b.bold = True
            r_b.font.name = 'Times New Roman'
            r_b.font.size = Pt(12)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(12)
        return p

    def add_image_space(figure_title, description, height_in_inches=3.0):
        table = doc.add_table(rows=1, cols=1)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = table.cell(0, 0)
        cell.width = Inches(6.5)
        set_cell_background(cell, 'F8FAFC')
        set_cell_margins(cell, top=200, bottom=200, left=200, right=200)

        # Border styling: dashed blue border
        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(
            f'<w:tcBorders {nsdecls("w")}>'
            f'<w:top w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/>'
            f'<w:bottom w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/>'
            f'<w:left w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/>'
            f'<w:right w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/>'
            f'</w:tcBorders>'
        )
        tcPr.append(borders)

        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(20)
        p.paragraph_format.space_after = Pt(6)

        r_icon = p.add_run("📷 [ SCREENSHOT / IMAGE PLACEHOLDER ]\n")
        r_icon.bold = True
        r_icon.font.name = 'Times New Roman'
        r_icon.font.size = Pt(11)
        r_icon.font.color.rgb = RGBColor(0x00, 0x52, 0xCC)

        r_title = p.add_run(f"{figure_title}\n")
        r_title.bold = True
        r_title.font.name = 'Times New Roman'
        r_title.font.size = Pt(12)
        r_title.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

        r_desc = p.add_run(f"({description})\n\n[ Paste or Insert your UI Screenshot here ]")
        r_desc.italic = True
        r_desc.font.name = 'Times New Roman'
        r_desc.font.size = Pt(10)
        r_desc.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

        p.paragraph_format.space_after = Pt(20)

        p_caption = doc.add_paragraph()
        p_caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_caption.paragraph_format.space_before = Pt(4)
        p_caption.paragraph_format.space_after = Pt(10)
        r_cap = p_caption.add_run(f"{figure_title}")
        r_cap.bold = True
        r_cap.font.name = 'Times New Roman'
        r_cap.font.size = Pt(10.5)
        r_cap.font.color.rgb = RGBColor(0x47, 0x55, 0x69)

    # =========================================================================
    # PAGE 1: TITLE PAGE (Exact Match to User's Page 1 Image)
    # =========================================================================
    p1 = doc.add_paragraph()
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p1.paragraph_format.space_before = Pt(10)
    p1.paragraph_format.space_after = Pt(14)
    r1 = p1.add_run("🏛️  🎓  📖\n\nA OJT REPORT ON")
    r1.bold = True
    r1.font.name = 'Times New Roman'
    r1.font.size = Pt(13)
    r1.font.color.rgb = RGBColor(0x11, 0x18, 0x27)

    # Decorative separator line
    p_sep = doc.add_paragraph()
    p_sep.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sep.paragraph_format.space_before = Pt(2)
    p_sep.paragraph_format.space_after = Pt(14)
    r_sep = p_sep.add_run("----------------------------------------------------------------------------------------------------")
    r_sep.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
    r_sep.font.size = Pt(9)

    p_sub_to = doc.add_paragraph()
    p_sub_to.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub_to.paragraph_format.space_after = Pt(8)
    r_sub_to = p_sub_to.add_run("Submitted to")
    r_sub_to.font.name = 'Times New Roman'
    r_sub_to.font.size = Pt(12)
    r_sub_to.italic = True

    p_uni = doc.add_paragraph()
    p_uni.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_uni.paragraph_format.space_after = Pt(18)
    r_uni = p_uni.add_run("SHIVAJI UNIVERSITY, KOLHAPUR")
    r_uni.bold = True
    r_uni.font.name = 'Times New Roman'
    r_uni.font.size = Pt(16)
    r_uni.font.color.rgb = RGBColor(0xCC, 0x00, 0x00) # Crimson Red

    p_deg = doc.add_paragraph()
    p_deg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_deg.paragraph_format.space_after = Pt(4)
    r_deg1 = p_deg.add_run("In Partial Fulfillment of the Requirements for the Degree of\n")
    r_deg1.font.name = 'Times New Roman'
    r_deg1.font.size = Pt(11)
    r_deg1.italic = True

    r_deg2 = p_deg.add_run("BACHELOR OF COMPUTER SCIENCE (B.Sc. - III)\n")
    r_deg2.bold = True
    r_deg2.font.name = 'Times New Roman'
    r_deg2.font.size = Pt(13)

    r_deg3 = p_deg.add_run("SEMESTER - V")
    r_deg3.bold = True
    r_deg3.font.name = 'Times New Roman'
    r_deg3.font.size = Pt(12)

    p_by_lbl = doc.add_paragraph()
    p_by_lbl.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by_lbl.paragraph_format.space_before = Pt(22)
    p_by_lbl.paragraph_format.space_after = Pt(4)
    r_by_lbl = p_by_lbl.add_run("Submitted By:")
    r_by_lbl.bold = True
    r_by_lbl.font.name = 'Times New Roman'
    r_by_lbl.font.size = Pt(12)

    p_by_name = doc.add_paragraph()
    p_by_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by_name.paragraph_format.space_after = Pt(24)
    r_by_name = p_by_name.add_run("Miss : Sayali Vitthal Chavan")
    r_by_name.bold = True
    r_by_name.font.name = 'Times New Roman'
    r_by_name.font.size = Pt(13)

    p_dept = doc.add_paragraph()
    p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_dept.paragraph_format.space_after = Pt(6)
    r_dept = p_dept.add_run("Department of Computer Science")
    r_dept.font.name = 'Times New Roman'
    r_dept.font.size = Pt(12)

    p_clg = doc.add_paragraph()
    p_clg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_clg.paragraph_format.space_after = Pt(28)
    r_clg = p_clg.add_run("Padmabhushan  Dr.Vasantraodada Patil Mahavidyalaya, Tasgaon")
    r_clg.bold = True
    r_clg.underline = True
    r_clg.font.name = 'Times New Roman'
    r_clg.font.size = Pt(13)

    p_ay = doc.add_paragraph()
    p_ay.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ay.paragraph_format.space_before = Pt(10)
    p_ay.paragraph_format.space_after = Pt(10)
    r_ay = p_ay.add_run("Academic Year: 2026–2027")
    r_ay.bold = True
    r_ay.font.name = 'Times New Roman'
    r_ay.font.size = Pt(14)
    r_ay.font.color.rgb = RGBColor(0x80, 0x00, 0x00) # Dark Maroon

    doc.add_page_break()

    # =========================================================================
    # PAGE 2: CERTIFICATE PAGE (Exact Match to User's Page 2 Image)
    # =========================================================================
    p_cert_clg = doc.add_paragraph()
    p_cert_clg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cert_clg.paragraph_format.space_before = Pt(14)
    p_cert_clg.paragraph_format.space_after = Pt(10)
    r_cert_clg = p_cert_clg.add_run("Padmabhushan Dr. Vasantraodada Patil Mahavidyalaya, Tasgaon")
    r_cert_clg.bold = True
    r_cert_clg.underline = True
    r_cert_clg.font.name = 'Times New Roman'
    r_cert_clg.font.size = Pt(13)

    p_cert_dept = doc.add_paragraph()
    p_cert_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cert_dept.paragraph_format.space_after = Pt(14)
    r_cert_dept = p_cert_dept.add_run("DEPARTMENT OF COMPUTER SCIENCE")
    r_cert_dept.bold = True
    r_cert_dept.font.name = 'Times New Roman'
    r_cert_dept.font.size = Pt(13)
    r_cert_dept.font.color.rgb = RGBColor(0xCC, 0x00, 0x00) # Red

    p_cert_h = doc.add_paragraph()
    p_cert_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cert_h.paragraph_format.space_after = Pt(20)
    r_cert_h = p_cert_h.add_run("CERTIFICATE")
    r_cert_h.bold = True
    r_cert_h.font.name = 'Times New Roman'
    r_cert_h.font.size = Pt(14)
    r_cert_h.font.color.rgb = RGBColor(0x00, 0x80, 0x00) # Green

    p_cert_body = doc.add_paragraph()
    p_cert_body.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_cert_body.paragraph_format.line_spacing = 1.35
    p_cert_body.paragraph_format.space_after = Pt(30)
    r_cert_body = p_cert_body.add_run(
        "This is to certify that the project report entitled “Browser-Based Agile Task and Issue Management System using React.js and Client-Side Storage” submitted by Sayali Vitthal Chavan is a bona fide record of work carried out in partial fulfillment of the requirements for the Degree of Bachelor of Computer Science (B.Sc. - III) Semester - V under Shivaji University, Kolhapur during the academic year 2026–2027."
    )
    r_cert_body.font.name = 'Times New Roman'
    r_cert_body.font.size = Pt(12)

    p_meta1 = doc.add_paragraph()
    p_meta1.paragraph_format.space_after = Pt(4)
    r_p = p_meta1.add_run("Place: Tasgaon")
    r_p.font.name = 'Times New Roman'
    r_p.font.size = Pt(12)

    p_meta2 = doc.add_paragraph()
    p_meta2.paragraph_format.space_after = Pt(50)
    r_d = p_meta2.add_run("Date: [    /    /        ]")
    r_d.font.name = 'Times New Roman'
    r_d.font.size = Pt(12)

    # Signatures Table
    t_sig = doc.add_table(rows=1, cols=2)
    t_sig.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_sig.autofit = False
    for row in t_sig.rows:
        row.cells[0].width = Inches(3.25)
        row.cells[1].width = Inches(3.25)

    cell_l = t_sig.cell(0, 0)
    p_l = cell_l.paragraphs[0]
    p_l.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r_l1 = p_l.add_run("_____________________\n")
    r_l1.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
    r_l2 = p_l.add_run("External Examiner")
    r_l2.bold = True
    r_l2.font.name = 'Times New Roman'
    r_l2.font.size = Pt(11)

    cell_r = t_sig.cell(0, 1)
    p_r = cell_r.paragraphs[0]
    p_r.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r_r1 = p_r.add_run("_____________________\n")
    r_r1.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
    r_r2 = p_r.add_run("Prof. V. T. Kumbhar\n")
    r_r2.bold = True
    r_r2.font.name = 'Times New Roman'
    r_r2.font.size = Pt(11)
    r_r3 = p_r.add_run("Head of Department / Guide")
    r_r3.font.name = 'Times New Roman'
    r_r3.font.size = Pt(10.5)
    r_r3.italic = True

    doc.add_page_break()

    # =========================================================================
    # PAGE 3: ACKNOWLEDGEMENT & ABSTRACT (Exact Match to User's Page 3 Image)
    # =========================================================================
    p_ack_h = doc.add_paragraph()
    p_ack_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ack_h.paragraph_format.space_before = Pt(12)
    p_ack_h.paragraph_format.space_after = Pt(10)
    r_ack_h = p_ack_h.add_run("ACKNOWLEDGEMENT")
    r_ack_h.bold = True
    r_ack_h.font.name = 'Times New Roman'
    r_ack_h.font.size = Pt(14)
    r_ack_h.font.color.rgb = RGBColor(0x00, 0x80, 0x00) # Green

    p_ack_b = doc.add_paragraph()
    p_ack_b.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_ack_b.paragraph_format.line_spacing = 1.25
    p_ack_b.paragraph_format.space_after = Pt(18)
    r_ack_b = p_ack_b.add_run(
        "I would like to express my sincere gratitude to Sumit Kamble (HR) and the management team at Raw Gems for providing me with the valuable opportunity to undergo my internship at their esteemed organization. Working on the Task Management project has been an enriching learning experience. I am deeply thankful for the continuous support, professional environment, and resources provided to me throughout my internship tenure, which were instrumental in the successful completion of this project."
    )
    r_ack_b.font.name = 'Times New Roman'
    r_ack_b.font.size = Pt(12)

    p_abs_h = doc.add_paragraph()
    p_abs_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_abs_h.paragraph_format.space_before = Pt(10)
    p_abs_h.paragraph_format.space_after = Pt(10)
    r_abs_h = p_abs_h.add_run("ABSTRACT")
    r_abs_h.bold = True
    r_abs_h.font.name = 'Times New Roman'
    r_abs_h.font.size = Pt(14)
    r_abs_h.font.color.rgb = RGBColor(0x00, 0x52, 0xCC) # Blue

    p_abs_b = doc.add_paragraph()
    p_abs_b.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_abs_b.paragraph_format.line_spacing = 1.25
    p_abs_b.paragraph_format.space_after = Pt(14)
    r_abs_b = p_abs_b.add_run(
        "This report documents the internship undertaken at Raw Gems, focusing on the development and implementation of a Task Management System. The primary objective of this project was to design an efficient, user-friendly platform to streamline task allocation, track progress, and improve workflow productivity within teams. The system enables users to create, update, assign, and monitor tasks with real-time status tracking, priority tagging, and deadline management. Throughout the internship, practical knowledge was gained in software development practices, database integration, and UI/UX implementation using modern web technologies. The resulting system provides an intuitive interface that reduces manual tracking overhead and enhances overall team collaboration."
    )
    r_abs_b.font.name = 'Times New Roman'
    r_abs_b.font.size = Pt(12)

    p_kw = doc.add_paragraph()
    p_kw.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p_kw.paragraph_format.space_before = Pt(6)
    p_kw.paragraph_format.space_after = Pt(10)
    r_kw_lbl = p_kw.add_run("Keywords: ")
    r_kw_lbl.bold = True
    r_kw_lbl.font.name = 'Times New Roman'
    r_kw_lbl.font.size = Pt(11)
    r_kw_val = p_kw.add_run("Agile Task Board, React.js, Client-Side Persistence, LocalStorage API, HTML5 Drag and Drop, Serverless Architecture.")
    r_kw_val.italic = True
    r_kw_val.font.name = 'Times New Roman'
    r_kw_val.font.size = Pt(11)

    doc.add_page_break()

    # =========================================================================
    # PROJECT SYNOPSIS
    # =========================================================================
    add_chapter_heading("PROJECT SYNOPSIS")

    synopsis_table = doc.add_table(rows=7, cols=2)
    synopsis_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    synopsis_table.autofit = False
    set_table_borders(synopsis_table)

    col_widths = [Inches(2.2), Inches(4.3)]
    synopsis_data = [
        ("Project Title", "Task Management System (Browser-Based Agile Task & Issue Tracker)"),
        ("Project Type", "Web Application / On-the-Job Training (OJT) Internship Project"),
        ("Internship Host Organization", "Raw Gems"),
        ("Industry Mentor / HR Guide", "Sumit Kamble (HR), Raw Gems Management Team"),
        ("Frontend Technology Stack", "React.js, Vite, HTML5, Modern CSS, Lucide Icons"),
        ("Data Persistence & Storage", "Client-Side LocalStorage Engine with Real-time Context API Synchronization"),
        ("Primary Target Users", "Software Engineering Teams, Project Managers, Agile Scrum Teams, and Student Project Groups")
    ]

    for row_idx, (label, val) in enumerate(synopsis_data):
        row = synopsis_table.rows[row_idx]
        row.cells[0].width = col_widths[0]
        row.cells[1].width = col_widths[1]
        
        c0 = row.cells[0]
        set_cell_background(c0, "F1F5F9")
        set_cell_margins(c0, top=100, bottom=100, left=120, right=120)
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(label)
        r0.bold = True
        r0.font.size = Pt(11)
        r0.font.name = 'Times New Roman'

        c1 = row.cells[1]
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c1, top=100, bottom=100, left=120, right=120)
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(val)
        r1.font.size = Pt(11)
        r1.font.name = 'Times New Roman'

    add_body_p("", space_after=8)
    add_body_p(
        "The Project Synopsis encapsulates the core philosophy of this project: building a zero-latency, highly visual, and intuitive task management application. By combining the interactive power of React.js with persistent client-side storage, the system ensures seamless team coordination, clear accountability, and granular productivity metrics without the operational overhead of traditional heavy enterprise software."
    )

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 1: INTRODUCTION
    # =========================================================================
    add_chapter_heading("CHAPTER 1: INTRODUCTION")

    add_section_heading("1.1 Background and Context")
    add_body_p(
        "In modern software engineering and business management, efficient task coordination and issue tracking are critical determinants of project success. Traditional manual tracking mechanisms—such as physical whiteboards, shared spreadsheets, and fragmented chat conversations—often lead to communication silos, ambiguous task ownership, missed deadlines, and unmonitored scope creep."
    )
    add_body_p(
        "While heavy enterprise project management platforms exist in the market, they frequently suffer from steep learning curves, mandatory cloud account registrations, costly subscription tiers, and significant network latency. The Task Management System developed during this On-the-Job Training (OJT) internship at Raw Gems addresses these exact pain points by providing a browser-based, instant-loading, and visually responsive task board modeled on modern Agile and Kanban paradigms."
    )

    add_section_heading("1.2 Problem Statement")
    add_body_p(
        "Organizations and agile teams often face significant hurdles when coordinating distributed tasks:",
        bold_prefix="Core Challenges Identified: "
    )
    add_bullet_item("Lack of Centralized Visibility:", "Team leaders struggle to obtain an instantaneous high-level overview of task progress across development stages.")
    add_bullet_item("Inefficient Work Allocation:", "Without automated workload indicators, certain developers become overburdened while others remain underutilized.")
    add_bullet_item("Manual Tracking Friction:", "Complex enterprise tools impose excessive data-entry friction, resulting in outdated boards and unmaintained statuses.")
    add_bullet_item("Absence of Instant Local Persistence:", "Many lightweight tools lack robust local storage integration, leading to accidental data loss upon browser refresh.")

    add_section_heading("1.3 Purpose and Scope")
    add_body_p(
        "The primary purpose of this project is to build an interactive, high-performance Task Management System that empowers agile teams to plan, assign, execute, and analyze workflows seamlessly. The scope encompasses:"
    )
    add_bullet_item("Interactive Kanban Board:", "Four-stage agile pipeline (To Do, In Progress, Code Review, and Done) with fluid drag-and-drop mechanics.")
    add_bullet_item("Comprehensive Task Lifecycle:", "Rich creation, priority tags (Low, Medium, High, Urgent), subtask checklists, due date tracking, and comments.")
    add_bullet_item("Team and User Management:", "Dynamic user profiles, role designation, avatar customization, and real-time active task counts.")
    add_bullet_item("Analytics and Productivity Insights:", "Built-in analytics dashboard displaying status distributions, completion velocity, and team workload splits.")

    add_section_heading("1.4 Organization Profile & Internship Context")
    add_body_p(
        "This project was conceptualized and executed as an On-the-Job Training (OJT) initiative at Raw Gems. Under the mentorship of HR Sumit Kamble and the senior engineering team, real-world industry requirements were analyzed, translated into architectural blueprints, and developed through iterative agile sprints. This immersive industry exposure provided hands-on expertise in enterprise web architecture, reactive state management, and modern UX engineering."
    )

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 2: PROJECT OBJECTIVES
    # =========================================================================
    add_chapter_heading("CHAPTER 2: PROJECT OBJECTIVES")

    add_section_heading("2.1 Primary Objective")
    add_body_p(
        "To design, develop, and evaluate a robust, browser-based Task Management System using React.js and modern client-side storage technologies that simplifies agile task tracking and improves team productivity."
    )

    add_section_heading("2.2 Functional Objectives")
    add_bullet_item("Agile Workflow Visualisation:", "Provide an intuitive Kanban board representing task progression across multiple operational columns.")
    add_bullet_item("HTML5 Drag-and-Drop Interaction:", "Enable users to effortlessly move task cards across workflow stages with zero latency.")
    add_bullet_item("Granular Task Configuration:", "Allow users to attach titles, detailed descriptions, priorities, due dates, subtask checklists, and assignees to every ticket.")
    add_bullet_item("Dynamic Team Member Management:", "Implement user management features to add, view, and assign tasks to team members with role definitions.")
    add_bullet_item("Real-Time Search & Multi-Filter Engine:", "Facilitate rapid task retrieval using real-time search queries, priority filters, and assignee filtering.")
    add_bullet_item("Visual Analytics & Productivity Metrics:", "Provide data visualization summarizing project completion rate, task distribution, and individual workload.")
    add_bullet_item("Audit Trail & Activity Logging:", "Maintain a chronological log of task updates, assignee changes, and status transitions for accountability.")

    add_section_heading("2.3 Technical & Non-Functional Objectives")
    add_bullet_item("Zero-Server Dependency & Client-Side Reliability:", "Ensure 100% functionality and instantaneous load times through client-side state management and LocalStorage.")
    add_bullet_item("Responsive & Modern UI/UX:", "Deliver a clean, accessible, and polished user interface adhering to modern design principles and fluid micro-interactions.")
    add_bullet_item("Code Modularity & Extensibility:", "Structure the codebase into reusable React components, custom hooks, and centralized context providers for future cloud integration.")

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 3: SYSTEM ARCHITECTURE & DESIGN
    # =========================================================================
    add_chapter_heading("CHAPTER 3: SYSTEM ARCHITECTURE & DESIGN")

    add_section_heading("3.1 Architectural Overview")
    add_body_p(
        "The application is engineered using a modern Single Page Application (SPA) architecture built on React.js and Vite. The design pattern follows a unidirectional data flow governed by React Context API (`BoardContext.jsx`). This central state engine acts as the Single Source of Truth for task states, user rosters, filter criteria, and activity logs."
    )

    # Architectural Overview Box / Image Placeholder
    add_image_space(
        "Figure 3.1: System Architecture & Component Interaction Model",
        "High-level architectural block diagram depicting the React Context Provider, UI Components, HTML5 Drag-and-Drop layer, and LocalStorage engine."
    )

    add_section_heading("3.2 Workflow State Transition Model")
    add_body_p(
        "Tasks within the system follow a strictly governed lifecycle state machine. The four operational states and their transitions are detailed below:"
    )
    add_bullet_item("1. To Do (Backlog):", "Newly created tasks waiting for resource allocation and active development.")
    add_bullet_item("2. In Progress (Active):", "Tasks currently being worked on by the assigned team member.")
    add_bullet_item("3. Code Review (QA / Verification):", "Completed work undergoing quality assurance, peer review, and verification.")
    add_bullet_item("4. Done (Completed):", "Fully verified, tested, and accepted tasks marked as resolved.")

    # State Transition Diagram Box / Image Placeholder
    add_image_space(
        "Figure 3.2: Task Lifecycle & Agile State Transition Diagram",
        "Visual workflow transition model showing states: To Do -> In Progress -> Code Review -> Done."
    )

    add_section_heading("3.3 Data Model & Storage Schema")
    add_body_p(
        "All application data is modeled as structured JSON entities persisted locally within the browser's storage engine. The primary entities include:"
    )

    data_table = doc.add_table(rows=4, cols=3)
    data_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    data_table.autofit = False
    set_table_borders(data_table)

    headers = ["Entity Name", "Key Attributes", "Description & Usage"]
    for i, h in enumerate(headers):
        c = data_table.cell(0, i)
        set_cell_background(c, "0052CC")
        p = c.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(10.5)
        r.font.name = 'Times New Roman'
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    schema_data = [
        ("Task Entity (`tasks`)", "id, title, description, status, priority, assigneeId, dueDate, subtasks[], tags[], createdAt", "Stores all ticket metadata, completion status, and subtasks."),
        ("User Entity (`users`)", "id, name, email, role, avatar, activeTasksCount, department", "Stores team member profiles, assigned responsibilities, and avatars."),
        ("Activity Log (`logs`)", "id, taskId, actionType, timestamp, user, description", "Maintains chronological audit trail of all project modifications.")
    ]

    for r_idx, row_vals in enumerate(schema_data, start=1):
        for c_idx, val in enumerate(row_vals):
            c = data_table.cell(r_idx, c_idx)
            set_cell_background(c, "F8FAFC" if r_idx % 2 == 0 else "FFFFFF")
            set_cell_margins(c, top=80, bottom=80, left=100, right=100)
            p = c.paragraphs[0]
            r = p.add_run(val)
            r.font.size = Pt(10)
            r.font.name = 'Times New Roman'

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 4: CORE FEATURES & SYSTEM MODULES (WITH DEDICATED IMAGE SPACES)
    # =========================================================================
    add_chapter_heading("CHAPTER 4: CORE FEATURES & SYSTEM MODULES")

    # 4.1 Kanban Board
    add_section_heading("4.1 Interactive Kanban Task Board Module")
    add_body_p(
        "The Kanban Board serves as the central visual workspace. It organizes tasks into distinct, color-coded columns ('To Do', 'In Progress', 'Code Review', 'Done'). Each column dynamically renders task cards with priority badges, due date countdowns, assignee avatars, and subtask progress indicators. Users can drag and drop cards seamlessly between columns, automatically updating their status in real-time."
    )
    add_image_space(
        "Figure 4.1: Interactive Agile Kanban Board Interface",
        "Primary task board showing 4-column layout (To Do, In Progress, Code Review, Done) with active cards, priority tags, and quick-add buttons."
    )

    # 4.2 Management Team / User Management
    add_section_heading("4.2 Management Team & User Allocation Module")
    add_body_p(
        "The Management Team module (`UserModal.jsx`) enables administrators and project leads to manage the complete roster of team members. It displays active user profiles, email IDs, designations (such as Lead Architect, Scrum Master, Frontend Developer, QA Engineer), and real-time workload counts indicating how many active tasks are assigned to each member."
    )
    add_image_space(
        "Figure 4.2: Management Team & User Directory Interface",
        "User modal showing team member list, roles, avatar previews, workload indicators, and user management controls."
    )

    # 4.3 Task Creation & Detailed Editing
    add_section_heading("4.3 Task Creation & Detailed Task Modal Module")
    add_body_p(
        "The Create and Edit Task Modals (`CreateTaskModal.jsx` and `TaskDetailModal.jsx`) provide comprehensive form controls for ticket management. Users can input task titles, rich descriptions, assign team members from a dropdown, set urgency levels (Low, Medium, High, Urgent), define milestone due dates, attach tags, and maintain an interactive subtask checklist with completion checkmarks."
    )
    add_image_space(
        "Figure 4.3: Task Creation & Comprehensive Task Detail Modal",
        "Modal view displaying task attributes, subtask checklist items, priority selector, due date picker, and assignee dropdown."
    )

    # 4.4 Analytics Dashboard
    add_section_heading("4.4 Productivity Analytics & Project Insights Module")
    add_body_p(
        "The Analytics Dashboard (`AnalyticsView.jsx`) provides data-driven visualization for project stakeholders. It calculates overall project completion rates, displays visual progress bars for each stage, breaks down tasks by priority tiers, highlights overdue or approaching deadlines, and presents workload distribution graphs across all team members."
    )
    add_image_space(
        "Figure 4.4: Productivity Analytics & Metrics Dashboard",
        "Analytics screen featuring status breakdown charts, project completion percentage, priority distribution, and team workload summary."
    )

    # 4.5 Filter & Search Bar
    add_section_heading("4.5 Real-Time Search, Priority & Assignee Filtering Module")
    add_body_p(
        "The Board Filter Bar (`BoardFilterBar.jsx`) empowers users to instantly isolate relevant tasks across large backlogs. The module supports instant keystroke searching across titles and descriptions, single-click priority filtering (e.g., viewing only 'Urgent' or 'High' issues), assignee filtering, and a one-click 'Clear All Filters' mechanism."
    )
    add_image_space(
        "Figure 4.5: Multi-Criteria Filter & Real-Time Search Bar",
        "Header filter bar demonstrating text search, dropdown filters for assignees, priority toggles, and active filter pill tags."
    )

    # 4.6 Activity Logs & Subtasks
    add_section_heading("4.6 Audit Trail, Activity Logging & Subtask Tracking")
    add_body_p(
        "The system maintains an immutable chronological audit feed for every project action. Whenever a task is created, moved across columns, reassigned, or marked completed, an activity event is recorded with exact timestamps and user details. Furthermore, subtask checklists provide visual micro-progress bars directly on Kanban cards."
    )
    add_image_space(
        "Figure 4.6: Audit Trail, Activity Logs & Subtask Progress View",
        "Interface section displaying timestamped audit logs, status transition history, and interactive subtask progress tracking."
    )

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 5: HARDWARE & SOFTWARE SPECIFICATIONS
    # =========================================================================
    add_chapter_heading("CHAPTER 5: HARDWARE & SOFTWARE SPECIFICATIONS")

    add_section_heading("5.1 Hardware Requirements")
    add_body_p("The system is optimized for lightweight operation and runs seamlessly across standard desktop and laptop configurations:")
    
    hw_table = doc.add_table(rows=4, cols=2)
    hw_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hw_table.autofit = False
    set_table_borders(hw_table)
    
    hw_specs = [
        ("Processor", "Intel Core i3 / AMD Ryzen 3 or higher (2.0 GHz+ recommended)"),
        ("System Memory (RAM)", "4 GB RAM minimum (8 GB RAM recommended for multi-tab multitasking)"),
        ("Storage Space", "Minimum 200 MB free disk space for project build and local storage"),
        ("Display Resolution", "1366 x 768 minimum (1920 x 1080 Full HD recommended for optimal board view)")
    ]
    for idx, (k, v) in enumerate(hw_specs):
        r = hw_table.rows[idx]
        r.cells[0].width = Inches(2.2)
        r.cells[1].width = Inches(4.3)
        c0, c1 = r.cells[0], r.cells[1]
        set_cell_background(c0, "F1F5F9")
        set_cell_margins(c0, top=80, bottom=80, left=100, right=100)
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(k)
        r0.bold = True
        r0.font.size = Pt(10.5)
        r0.font.name = 'Times New Roman'
        
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c1, top=80, bottom=80, left=100, right=100)
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(v)
        r1.font.size = Pt(10.5)
        r1.font.name = 'Times New Roman'

    add_section_heading("5.2 Software Requirements & Development Stack")
    
    sw_table = doc.add_table(rows=6, cols=2)
    sw_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    sw_table.autofit = False
    set_table_borders(sw_table)

    sw_specs = [
        ("Operating System", "Microsoft Windows 10/11, macOS, or Linux"),
        ("Web Browser", "Google Chrome (v90+), Mozilla Firefox, Microsoft Edge, or Safari"),
        ("Development Runtime", "Node.js (v18.x or v20.x LTS) and NPM (v9.x+)"),
        ("Frontend Framework & Build Tool", "React.js 18.x, Vite (Fast HMR & Optimized Bundler)"),
        ("Styling & Icons", "Modern Vanilla CSS3 / Tailwind Utility Classes, Lucide React Icons"),
        ("Source Code Editor", "Visual Studio Code (VS Code) with ESLint & Prettier")
    ]
    for idx, (k, v) in enumerate(sw_specs):
        r = sw_table.rows[idx]
        r.cells[0].width = Inches(2.2)
        r.cells[1].width = Inches(4.3)
        c0, c1 = r.cells[0], r.cells[1]
        set_cell_background(c0, "F1F5F9")
        set_cell_margins(c0, top=80, bottom=80, left=100, right=100)
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(k)
        r0.bold = True
        r0.font.size = Pt(10.5)
        r0.font.name = 'Times New Roman'
        
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c1, top=80, bottom=80, left=100, right=100)
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(v)
        r1.font.size = Pt(10.5)
        r1.font.name = 'Times New Roman'

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 6: TESTING & RESULTS
    # =========================================================================
    add_chapter_heading("CHAPTER 6: SYSTEM TESTING & RESULTS")

    add_section_heading("6.1 Testing Methodology")
    add_body_p(
        "Comprehensive manual and functional verification was conducted across various browsers and viewports to ensure seamless stability, zero data loss, and smooth drag-and-drop mechanics."
    )

    add_section_heading("6.2 Functional Test Cases & Results Matrix")
    
    test_table = doc.add_table(rows=6, cols=4)
    test_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    test_table.autofit = False
    set_table_borders(test_table)

    t_headers = ["Test ID", "Test Case Description", "Expected Behavior", "Status"]
    t_widths = [Inches(1.0), Inches(2.2), Inches(2.3), Inches(1.0)]
    for i, h in enumerate(t_headers):
        c = test_table.cell(0, i)
        set_cell_background(c, "0052CC")
        p = c.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(10)
        r.font.name = 'Times New Roman'
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    test_cases = [
        ("TC-01", "Create New Task with subtasks & due date", "Task card successfully appears in 'To Do' column with all metadata.", "PASSED"),
        ("TC-02", "Drag card from 'To Do' to 'In Progress'", "Column updates instantly, state persists to LocalStorage, log is recorded.", "PASSED"),
        ("TC-03", "Filter board by Priority ('Urgent')", "Only cards tagged as 'Urgent' remain visible on the board.", "PASSED"),
        ("TC-04", "Browser Refresh / Reopen Test", "All existing tasks, user modifications, and logs retain state from LocalStorage.", "PASSED"),
        ("TC-05", "Analytics Metrics Recalculation", "Progress bars and status counts update immediately upon moving or creating tasks.", "PASSED")
    ]

    for r_idx, row_vals in enumerate(test_cases, start=1):
        for c_idx, val in enumerate(row_vals):
            c = test_table.cell(r_idx, c_idx)
            c.width = t_widths[c_idx]
            set_cell_background(c, "F8FAFC" if r_idx % 2 == 0 else "FFFFFF")
            set_cell_margins(c, top=80, bottom=80, left=90, right=90)
            p = c.paragraphs[0]
            r = p.add_run(val)
            r.font.size = Pt(9.5)
            r.font.name = 'Times New Roman'
            if c_idx == 3:
                r.bold = True
                r.font.color.rgb = RGBColor(0x00, 0x80, 0x00) # Green for PASSED

    add_section_heading("6.3 Key Benefits Achieved")
    add_bullet_item("Zero Server Latency:", "Sub-millisecond response time for all state modifications and instant local search.")
    add_bullet_item("Enhanced Team Transparency:", "Clear visual mapping of responsibilities, priorities, and impending deadlines.")
    add_bullet_item("Zero Setup Friction:", "Runs directly in any standard modern web browser with no mandatory cloud account logins.")

    doc.add_page_break()

    # =========================================================================
    # CHAPTER 7: FUTURE ENHANCEMENTS & CONCLUSION
    # =========================================================================
    add_chapter_heading("CHAPTER 7: FUTURE ENHANCEMENTS & CONCLUSION")

    add_section_heading("7.1 Future Scope & Enhancements")
    add_body_p(
        "While the current system provides a complete and powerful standalone solution, future development iterations can incorporate the following enterprise extensions:"
    )
    add_bullet_item("Cloud Database Synchronization:", "Integrating Firebase / Supabase or REST API backend for multi-device cloud synchronization.")
    add_bullet_item("Real-Time Multi-User Collaboration:", "Leveraging WebSockets (Socket.io) to enable live cursor tracking and concurrent team edits.")
    add_bullet_item("Automated Email & Push Notifications:", "Configuring reminder alerts for imminent deadlines and urgent priority assignments.")
    add_bullet_item("Export / Import Capabilities:", "Allowing one-click export of project data to CSV, Excel, and PDF formats.")

    add_section_heading("7.2 Conclusion")
    add_body_p(
        "The development of the Task Management System during the On-the-Job Training (OJT) internship at Raw Gems has been a comprehensively rewarding technical endeavor. The application successfully fulfills all specified functional and architectural requirements, delivering a modern, responsive, and visually intuitive platform for agile team management."
    )
    add_body_p(
        "By applying core computer science principles, modern React component architecture, and client-side data persistence mechanisms, the project demonstrates how modern web engineering can eliminate workflow friction, streamline task delegation, and elevate team productivity. The hands-on industry experience gained under the guidance of mentor Sumit Kamble and the Raw Gems technical team has bridged academic foundations with enterprise software development best practices."
    )

    add_section_heading("7.3 References & Bibliography")
    add_bullet_item("1.", "React.js Official Documentation – https://react.dev")
    add_bullet_item("2.", "Vite Next Generation Frontend Tooling – https://vitejs.dev")
    add_bullet_item("3.", "Mozilla Developer Network (MDN) Web Docs: Web Storage API & Drag and Drop API – https://developer.mozilla.org")
    add_bullet_item("4.", "Lucide Icons Guide & Component Reference – https://lucide.dev")
    add_bullet_item("5.", "Pressman, R. S. (2014). Software Engineering: A Practitioner's Approach. McGraw-Hill Education.")

    # Save document with error handling if file is open in MS Word
    output_files = [
        os.path.join(os.getcwd(), "Task_Management_Project_Report_Sayali.docx"),
        os.path.join(os.getcwd(), "BSc_Project_Report_Task_Management_Final.docx"),
        os.path.join(os.getcwd(), "BSc_Project_Report 1.docx"),
        os.path.join(os.getcwd(), "BSc_Project_Report_Browser_Agile_Jira.docx")
    ]
    
    saved_paths = []
    for file_path in output_files:
        try:
            doc.save(file_path)
            saved_paths.append(file_path)
        except PermissionError:
            print(f"File '{file_path}' is currently open in Word. Please close Word to overwrite.")
        except Exception as e:
            print(f"Error saving '{file_path}': {e}")
            
    print("Successfully saved files:")
    for p in saved_paths:
        print(f"-> {p}")

if __name__ == "__main__":
    generate_full_report()
