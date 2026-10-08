import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from PIL import Image, ImageDraw, ImageFont

# ==============================================================================
# 1. DIAGRAM & MOCKUP IMAGE GENERATION
# ==============================================================================
def create_diagrams(assets_dir):
    os.makedirs(assets_dir, exist_ok=True)
    
    def get_font(size, bold=False):
        try:
            if bold:
                return ImageFont.truetype("arialbd.ttf", size)
            return ImageFont.truetype("arial.ttf", size)
        except:
            return ImageFont.load_default()

    # 1. System Architecture Diagram
    img_arch = Image.new("RGB", (1200, 680), "#FFFFFF")
    draw = ImageDraw.Draw(img_arch)
    
    draw.rounded_rectangle([20, 20, 1180, 660], radius=15, outline="#0052CC", width=3)
    draw.text((600, 45), "SYSTEM ARCHITECTURE & COMPONENT HIERARCHY", fill="#0052CC", font=get_font(24, True), anchor="mm")
    
    # Top Level: React UI Application
    draw.rounded_rectangle([50, 80, 1150, 155], radius=10, fill="#EBF3FF", outline="#0052CC", width=2)
    draw.text((600, 105), "React.js Presentation Layer (Single Page Application - Vite Engine)", fill="#0747A6", font=get_font(19, True), anchor="mm")
    draw.text((600, 132), "Responsive Viewports  |  Light & Dark Themes  |  CSS Design Tokens", fill="#475569", font=get_font(13), anchor="mm")
    
    # Mid Level: State & Event Orchestrator
    draw.rounded_rectangle([50, 180, 1150, 300], radius=10, fill="#F1F5F9", outline="#334155", width=2)
    draw.text((600, 208), "Core State Orchestration Layer (BoardContext Provider)", fill="#0F172A", font=get_font(18, True), anchor="mm")
    
    modules = [
        ("Task CRUD & Movement Engine", "useCallback / functional state updates"),
        ("Dynamic User Registry (USR-ID)", "Initial, color tokens, task guards"),
        ("Multi-Parameter Filter Pipeline", "Title, tags, priority, assignee match"),
        ("Native HTML5 DND Event Broker", "DragStart, DragOver, Drop dispatchers")
    ]
    for idx, (title, sub) in enumerate(modules):
        x0 = 70 + idx * 270
        draw.rounded_rectangle([x0, 235, x0 + 250, 285], radius=6, fill="#FFFFFF", outline="#94A3B8", width=1)
        draw.text((x0 + 125, 252), title, fill="#0F172A", font=get_font(11, True), anchor="mm")
        draw.text((x0 + 125, 270), sub, fill="#64748B", font=get_font(9.5), anchor="mm")
        
    # UI Component Layer
    draw.rounded_rectangle([50, 325, 1150, 460], radius=10, fill="#FAF5FF", outline="#7C3AED", width=2)
    draw.text((600, 350), "Modular UI Component Ecosystem", fill="#6B21A8", font=get_font(18, True), anchor="mm")
    
    ui_comps = [
        ("Navbar & Global Filters", "Search, Assignee, Priority, Team Trigger"),
        ("Sidebar Navigation", "Views, Issue Counts, Quick Filter Shortcuts"),
        ("Kanban Board & Columns", "To Do, In Progress, In Review, Done Columns"),
        ("TaskCard Interactive Unit", "Key, Priority, Story Points, Initials Avatar"),
        ("Task & User Modals", "Create Issue, Task Details, Member Admin")
    ]
    for idx, (title, sub) in enumerate(ui_comps):
        x0 = 65 + idx * 218
        draw.rounded_rectangle([x0, 380, x0 + 205, 442], radius=6, fill="#FFFFFF", outline="#C084FC", width=1)
        draw.text((x0 + 102, 400), title, fill="#581C87", font=get_font(11, True), anchor="mm")
        draw.text((x0 + 102, 422), sub, fill="#7E22CE", font=get_font(8.5), anchor="mm")

    # Bottom Level: Client Persistence Storage
    draw.rounded_rectangle([50, 485, 1150, 625], radius=10, fill="#ECFDF5", outline="#059669", width=2)
    draw.text((600, 510), "Client-Side Persistence Layer (Browser LocalStorage Web API)", fill="#065F46", font=get_font(18, True), anchor="mm")
    
    store_keys = [
        ("Storage Key: jira_kanban_tasks_v3", "Normalized task entities, subtasks, activity comments"),
        ("Storage Key: jira_users", "Team member schema (ID, Name, Email, Avatar Color)"),
        ("Storage Key: jira_kanban_theme_v2", "Active theme token state (light | dark mode)"),
        ("Storage Key: jira_kanban_sidebar_v2", "Sidebar collapse state flag (boolean)")
    ]
    for idx, (k, desc) in enumerate(store_keys):
        x0 = 70 + idx * 270
        draw.rounded_rectangle([x0, 540, x0 + 250, 605], radius=6, fill="#FFFFFF", outline="#6EE7B7", width=1)
        draw.text((x0 + 125, 563), k, fill="#047857", font=get_font(10.5, True), anchor="mm")
        draw.text((x0 + 125, 585), desc, fill="#065F46", font=get_font(8.5), anchor="mm")

    path_arch = os.path.join(assets_dir, "diagram_architecture.png")
    img_arch.save(path_arch, "PNG", quality=95)

    # 2. State Transition / Lifecycle Workflow Diagram
    img_work = Image.new("RGB", (1200, 500), "#FFFFFF")
    draw_w = ImageDraw.Draw(img_work)
    draw_w.rounded_rectangle([20, 20, 1180, 480], radius=15, outline="#0284C7", width=3)
    draw_w.text((600, 45), "AGILE ISSUE LIFECYCLE & STATE TRANSITION WORKFLOW", fill="#0369A1", font=get_font(21, True), anchor="mm")
    
    stages = [
        ("Issue Inception", "Create Issue Modal\nValidation & Auto Key", "#0284C7", 70),
        ("TO DO", "WIP Queue\nReady for Sprint Work", "#475569", 310),
        ("IN PROGRESS", "Active Development\nDrag & Drop Moving", "#2563EB", 550),
        ("IN REVIEW", "Peer Review & QA\nCompliance Verification", "#7C3AED", 790),
        ("DONE", "Sprint Fulfilled\nConfetti Celebration", "#059669", 1030)
    ]
    
    for title, desc, color, cx in stages:
        draw_w.rounded_rectangle([cx - 95, 110, cx + 95, 245], radius=12, fill=color, outline="#0F172A", width=2)
        draw_w.text((cx, 138), title, fill="#FFFFFF", font=get_font(14, True), anchor="mm")
        draw_w.line([cx - 70, 162, cx + 70, 162], fill="#FFFFFF", width=1)
        lines = desc.split("\n")
        draw_w.text((cx, 186), lines[0], fill="#FFFFFF", font=get_font(10.5), anchor="mm")
        draw_w.text((cx, 208), lines[1], fill="#FFFFFF", font=get_font(10.5), anchor="mm")

    arrow_xs = [170, 410, 650, 890]
    for ax in arrow_xs:
        draw_w.polygon([(ax + 10, 170), (ax + 35, 180), (ax + 10, 190)], fill="#0284C7")
        draw_w.rectangle([ax - 25, 176, ax + 15, 184], fill="#0284C7")
        draw_w.text((ax + 5, 150), "HTML5 Drag", fill="#64748B", font=get_font(10, True), anchor="mm")

    draw_w.rounded_rectangle([70, 290, 1130, 445], radius=10, fill="#F8FAFC", outline="#CBD5E1", width=2)
    draw_w.text((600, 320), "Transactional LocalStorage Event Loop", fill="#0F172A", font=get_font(15, True), anchor="mm")
    draw_w.text((600, 355), "Event Trigger: onDrop() / onDragStart() -> Action Dispatch: moveTask(taskId, targetColumnId)", fill="#2563EB", font=get_font(12), anchor="mm")
    draw_w.text((600, 385), "Immutable React State Mutation (setTasks) -> Side Effect Trigger (useEffect) -> JSON.stringify Serialization", fill="#475569", font=get_font(12), anchor="mm")
    draw_w.text((600, 415), "Data Persisted to 'jira_kanban_tasks_v3' (0ms Network Latency, Complete Offline Support)", fill="#059669", font=get_font(12, True), anchor="mm")

    path_work = os.path.join(assets_dir, "diagram_workflow.png")
    img_work.save(path_work, "PNG", quality=95)

    # 3. UI Kanban Board & Modal Mockup Illustration
    img_ui = Image.new("RGB", (1200, 640), "#F4F5F7")
    draw_ui = ImageDraw.Draw(img_ui)
    
    draw_ui.rounded_rectangle([10, 10, 1190, 630], radius=12, fill="#FFFFFF", outline="#CBD5E1", width=2)
    
    # Top Navbar Mockup
    draw_ui.rectangle([10, 10, 1190, 60], fill="#0747A6")
    draw_ui.text((30, 35), "JIRA AGILE", fill="#FFFFFF", font=get_font(17, True), anchor="lm")
    draw_ui.rounded_rectangle([160, 20, 280, 50], radius=4, fill="#0052CC")
    draw_ui.text((220, 35), "Platform Engineering", fill="#FFFFFF", font=get_font(11), anchor="mm")
    
    draw_ui.rounded_rectangle([320, 20, 600, 50], radius=4, fill="#FFFFFF")
    draw_ui.text((340, 35), "Search issues, keys, or tags...", fill="#94A3B8", font=get_font(11), anchor="lm")
    
    draw_ui.rounded_rectangle([620, 20, 730, 50], radius=4, fill="#0052CC")
    draw_ui.text((675, 35), "+ Create Issue", fill="#FFFFFF", font=get_font(11, True), anchor="mm")
    
    draw_ui.rounded_rectangle([740, 20, 850, 50], radius=4, fill="#0052CC")
    draw_ui.text((795, 35), "👥 Manage Team", fill="#FFFFFF", font=get_font(11, True), anchor="mm")
    
    cols = [
        ("TO DO", 4, 30, "#F1F5F9", "#475569"),
        ("IN PROGRESS", 3, 320, "#EFF6FF", "#2563EB"),
        ("IN REVIEW", 2, 610, "#FAF5FF", "#7C3AED"),
        ("DONE", 5, 900, "#ECFDF5", "#059669")
    ]
    
    for title, cnt, cx, bgcol, bdr in cols:
        draw_ui.rounded_rectangle([cx, 75, cx + 270, 615], radius=8, fill=bgcol, outline=bdr, width=1)
        draw_ui.text((cx + 15, 98), title, fill="#1E293B", font=get_font(12, True), anchor="lm")
        draw_ui.rounded_rectangle([cx + 225, 88, cx + 255, 110], radius=10, fill="#E2E8F0")
        draw_ui.text((cx + 240, 98), str(cnt), fill="#475569", font=get_font(10, True), anchor="mm")

    cards = [
        (30, 125, "KAN-101", "OAuth2 PKCE Token Rotation", "Story", "HIGH", "5 pts", "Sarah Connor", "#7C3AED", "SC"),
        (30, 255, "KAN-102", "Refactor Context State Hooks", "Task", "MEDIUM", "2 pts", "David Kim", "#059669", "DK"),
        (320, 125, "KAN-104", "Drag & Drop Kanban Flow", "Story", "HIGH", "8 pts", "Alex Morgan", "#2563EB", "AM"),
        (610, 125, "KAN-105", "Audit Docker Base Vulnerabilities", "Task", "HIGH", "3 pts", "Elena Banvari", "#DC2626", "EB"),
        (900, 125, "KAN-108", "Dark Mode Color Tokens", "Story", "MEDIUM", "3 pts", "David Kim", "#059669", "DK"),
        (900, 255, "KAN-109", "Toast Notifications System", "Task", "LOW", "1 pt", "Sarah Connor", "#7C3AED", "SC")
    ]
    
    for cx, cy, key, title, itype, prio, pts, user, ucol, init in cards:
        draw_ui.rounded_rectangle([cx + 10, cy, cx + 260, cy + 115], radius=6, fill="#FFFFFF", outline="#CBD5E1", width=1)
        draw_ui.text((cx + 20, cy + 17), key, fill="#64748B", font=get_font(10.5, True), anchor="lm")
        draw_ui.rounded_rectangle([cx + 190, cy + 9, cx + 250, cy + 25], radius=4, fill="#FEE2E2" if prio == "HIGH" else "#FEF3C7")
        draw_ui.text((cx + 220, cy + 17), prio, fill="#DC2626" if prio == "HIGH" else "#D97706", font=get_font(8.5, True), anchor="mm")
        
        draw_ui.text((cx + 20, cy + 42), title[:30], fill="#0F172A", font=get_font(11.5, True), anchor="lm")
        
        draw_ui.rounded_rectangle([cx + 20, cy + 80, cx + 70, cy + 100], radius=4, fill="#F1F5F9")
        draw_ui.text((cx + 45, cy + 90), pts, fill="#475569", font=get_font(9.5), anchor="mm")
        
        draw_ui.ellipse([cx + 185, cy + 77, cx + 210, cy + 102], fill=ucol)
        draw_ui.text((cx + 197, cy + 90), init, fill="#FFFFFF", font=get_font(9.5, True), anchor="mm")
        draw_ui.text((cx + 216, cy + 90), user.split()[0], fill="#64748B", font=get_font(9.5), anchor="lm")

    path_ui = os.path.join(assets_dir, "mockup_kanban_ui.png")
    img_ui.save(path_ui, "PNG", quality=95)

    return path_arch, path_work, path_ui


# ==============================================================================
# 2. WORD DOCUMENT COMPILATION (.DOCX)
# ==============================================================================
def build_word_report():
    assets_dir = "g:/project/task_managment/report_assets"
    path_arch, path_work, path_ui = create_diagrams(assets_dir)
    
    doc = docx.Document()

    # Standard Page Setup: 0.85-Inch Margins to eliminate unwanted blank page overflow
    for section in doc.sections:
        section.top_margin = Inches(0.85)
        section.bottom_margin = Inches(0.85)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)

    # Base typography styling
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(11.5)
    normal_style.font.color.rgb = RGBColor(0x11, 0x18, 0x27)

    def set_cell_background(cell, fill_hex):
        shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shading)

    def set_cell_margins(cell, top=60, bottom=60, left=90, right=90):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
        tcPr.append(tcMar)

    def set_table_borders(table, color="0052CC", sz="8", val="single"):
        tblPr = table._tbl.tblPr
        tblBorders = tblPr.find(qn('w:tblBorders'))
        if tblBorders is not None:
            tblPr.remove(tblBorders)
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>\n'
            f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'  <w:left w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'  <w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'  <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'  <w:insideV w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)

    def set_col_widths(table, widths):
        for i, col in enumerate(table.columns):
            if i < len(widths):
                col.width = Inches(widths[i])
        for row in table.rows:
            for i, cell in enumerate(row.cells):
                if i < len(widths):
                    cell.width = Inches(widths[i])

    def add_chapter_heading(title_text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(10)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(title_text)
        run.bold = True
        run.font.size = Pt(15)
        run.font.name = 'Times New Roman'
        run.font.color.rgb = RGBColor(0x00, 0x38, 0x82)

    def add_paragraph(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.line_spacing = 1.18
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(6)
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(11.5)
        return p

    def add_embedded_image(image_path, caption_text, width_inches=5.4):
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(8)
        p_img.paragraph_format.space_after = Pt(3)
        run_img = p_img.add_run()
        run_img.add_picture(image_path, width=Inches(width_inches))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_before = Pt(0)
        p_cap.paragraph_format.space_after = Pt(10)
        r_cap = p_cap.add_run(caption_text)
        r_cap.bold = True
        r_cap.font.size = Pt(10)
        r_cap.font.name = 'Times New Roman'
        r_cap.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

    def add_code_snippet(title_text, code_str):
        p_title = doc.add_paragraph()
        p_title.paragraph_format.space_before = Pt(10)
        p_title.paragraph_format.space_after = Pt(3)
        p_title.paragraph_format.keep_with_next = True
        r_t = p_title.add_run(title_text)
        r_t.bold = True
        r_t.font.name = 'Consolas'
        r_t.font.size = Pt(9.5)
        r_t.font.color.rgb = RGBColor(0x07, 0x47, 0xA6)

        table = doc.add_table(rows=1, cols=1)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        set_col_widths(table, [6.8])
        cell = table.cell(0, 0)
        set_cell_background(cell, 'F8FAFC')
        set_cell_margins(cell, top=70, bottom=70, left=90, right=90)
        
        tblPr = table._tbl.tblPr
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>\n'
            f'  <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>\n'
            f'  <w:left w:val="single" w:sz="18" w:space="0" w:color="0052CC"/>\n'
            f'  <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>\n'
            f'  <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>\n'
            f'</w:tblBorders>'
        )
        tblPr.append(borders)
        
        p = cell.paragraphs[0]
        p.paragraph_format.line_spacing = 1.05
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        run = p.add_run(code_str.strip())
        run.font.name = 'Consolas'
        run.font.size = Pt(8.5)
        run.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

    # -------------------------------------------------------------
    # PAGE 1: COVER PAGE
    # -------------------------------------------------------------
    p_uni = doc.add_paragraph()
    p_uni.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_uni.paragraph_format.space_before = Pt(12)
    p_uni.paragraph_format.space_after = Pt(2)
    r_uni = p_uni.add_run("SHIVAJI UNIVERSITY, KOLHAPUR")
    r_uni.bold = True
    r_uni.font.size = Pt(16)
    r_uni.font.color.rgb = RGBColor(0x07, 0x47, 0xA6)

    p_rep = doc.add_paragraph()
    p_rep.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_rep.paragraph_format.space_after = Pt(12)
    r_rep = p_rep.add_run("A Project Report on")
    r_rep.font.size = Pt(12)
    r_rep.italic = True

    p_proj_title = doc.add_paragraph()
    p_proj_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_proj_title.paragraph_format.space_after = Pt(14)
    r_title = p_proj_title.add_run("“Browser-Based Agile Task and Issue Management System using React.js and Client-Side Storage”")
    r_title.bold = True
    r_title.font.size = Pt(15.5)
    r_title.font.color.rgb = RGBColor(0x00, 0x52, 0xCC)

    p_subm = doc.add_paragraph()
    p_subm.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_subm.paragraph_format.space_after = Pt(12)
    r_subm = p_subm.add_run("Submitted to\nShivaji University, Kolhapur\nIn Partial Fulfillment of the Requirements for the Degree of\n")
    r_subm.font.size = Pt(11.5)
    r_deg = p_subm.add_run("BACHELOR OF COMPUTER SCIENCE (B.Sc. - III)\nSEMESTER - V")
    r_deg.bold = True
    r_deg.font.size = Pt(13)

    p_by = doc.add_paragraph()
    p_by.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by.paragraph_format.space_before = Pt(8)
    p_by.paragraph_format.space_after = Pt(4)
    r_by_h = p_by.add_run("Submitted By:\n")
    r_by_h.bold = True
    r_by_h.font.size = Pt(11)
    r_by_names = p_by.add_run("1. [Student Full Name] (Roll No: [Roll No], PRN: [PRN Number])\n2. [Team Member 2 Name] (Roll No: [Roll No], PRN: [PRN Number])\n3. [Team Member 3 Name] (Roll No: [Roll No], PRN: [PRN Number])")
    r_by_names.font.size = Pt(11)

    p_guid = doc.add_paragraph()
    p_guid.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_guid.paragraph_format.space_before = Pt(10)
    p_guid.paragraph_format.space_after = Pt(3)
    r_gh = p_guid.add_run("Under the Guidance of:\n")
    r_gh.font.size = Pt(11)
    r_gn = p_guid.add_run("Prof. V. T. Kumbhar\n")
    r_gn.bold = True
    r_gn.font.size = Pt(12)
    r_gd = p_guid.add_run("Head, Department of Computer Science")
    r_gd.font.size = Pt(11)

    p_coll = doc.add_paragraph()
    p_coll.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_coll.paragraph_format.space_before = Pt(16)
    r_clg = p_coll.add_run("Padmabhushan Dr. Vasantraodada Patil Mahavidyalaya, Tasgaon\nDepartment of Computer Science\nAcademic Year: 2026–2027")
    r_clg.bold = True
    r_clg.font.size = Pt(12)
    r_clg.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 2: CERTIFICATE PAGE
    # -------------------------------------------------------------
    p_chead = doc.add_paragraph()
    p_chead.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_chead.paragraph_format.space_before = Pt(10)
    p_chead.paragraph_format.space_after = Pt(2)
    r_ch1 = p_chead.add_run("Padmabhushan Dr. Vasantraodada Patil Mahavidyalaya, Tasgaon\n")
    r_ch1.bold = True
    r_ch1.font.size = Pt(14)
    r_ch2 = p_chead.add_run("DEPARTMENT OF COMPUTER SCIENCE\n")
    r_ch2.bold = True
    r_ch2.font.size = Pt(13)
    r_ch2.font.color.rgb = RGBColor(0x00, 0x52, 0xCC)

    add_chapter_heading("CERTIFICATE")

    add_paragraph("This is to certify that the project report entitled “Browser-Based Agile Task and Issue Management System using React.js and Client-Side Storage” submitted by [Student Full Name] (PRN: [PRN Number]), [Team Member 2 Name] (PRN: [PRN Number]), and [Team Member 3 Name] (PRN: [PRN Number]) is a bona fide record of work carried out in partial fulfillment of the requirements for the Degree of Bachelor of Computer Science (B.Sc. - III) Semester - V under Shivaji University, Kolhapur during the academic year 2026–2027.")

    add_paragraph("The project work has been carried out under our supervision and guidance, and to the best of our knowledge, has not been submitted elsewhere for the award of any other degree or diploma.")

    p_loc = doc.add_paragraph()
    p_loc.paragraph_format.space_before = Pt(20)
    p_loc.paragraph_format.space_after = Pt(20)
    p_loc.add_run("Place: Tasgaon\nDate: [DD/MM/2026]")

    t_sigs = doc.add_table(rows=2, cols=2)
    t_sigs.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_col_widths(t_sigs, [3.4, 3.4])
    sig_cells = [
        ("___________________________\nProject Guide", 0, 0),
        ("___________________________\nInternal Examiner", 0, 1),
        ("___________________________\nExternal Examiner", 1, 0),
        ("___________________________\nProf. V. T. Kumbhar\nHead of the Department", 1, 1)
    ]
    for text, r_idx, c_idx in sig_cells:
        cell = t_sigs.cell(r_idx, c_idx)
        cell.text = text
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].font.size = Pt(11)
        set_cell_margins(cell, top=80, bottom=80, left=80, right=80)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 3: ACKNOWLEDGEMENT & ABSTRACT
    # -------------------------------------------------------------
    add_chapter_heading("ACKNOWLEDGEMENT")
    add_paragraph("We express our deepest gratitude to our project guide and Head of Department, Prof. V. T. Kumbhar, for his continuous guidance, constructive suggestions, and technical encouragement throughout the development of this project. We also extend our sincere thanks to the Principal and faculty members of the Department of Computer Science at Padmabhushan Dr. Vasantraodada Patil Mahavidyalaya, Tasgaon, for providing the necessary computing resources, lab facilities, and academic support to complete this mini-project.")

    add_chapter_heading("ABSTRACT")
    add_paragraph("Agile project management and Kanban workflows are fundamental to contemporary software engineering, allowing cross-functional teams to visualize task states, manage work-in-progress limits, and achieve smooth sprint delivery. However, enterprise issue tracking tools such as Atlassian Jira and Trello depend heavily on multi-tenant cloud backends, introducing network latency, requiring subscription fees, and preventing offline execution. This project presents a high-performance, browser-executable Agile Task and Issue Management System built with React.js, Tailwind CSS design tokens, and the browser-native LocalStorage Web API.")
    add_paragraph("The system features an interactive 60-FPS Kanban board leveraging native HTML5 Drag-and-Drop mechanics, full issue CRUD operations with rich metadata (priority levels, story points, due dates, subtask checklists, and activity comments), dynamic team member management with initials extraction and safe deletion checks, and multi-criteria query filtering. Operating entirely within the client-side sandbox, the application delivers zero-latency state transitions, absolute local data privacy, and full offline persistence across browser reloads.")

    p_kw = doc.add_paragraph()
    p_kw.paragraph_format.space_before = Pt(4)
    p_kw.paragraph_format.space_after = Pt(0)
    r_kwh = p_kw.add_run("Keywords: ")
    r_kwh.bold = True
    p_kw.add_run("Agile Kanban Board, React.js, Client-Side Persistence, LocalStorage API, HTML5 Drag and Drop, Serverless Architecture.")

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 4: INDEX / TABLE OF CONTENTS
    # -------------------------------------------------------------
    add_chapter_heading("INDEX / TABLE OF CONTENTS")

    t_index = doc.add_table(rows=13, cols=3)
    t_index.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_index, color="0052CC", sz="8")
    set_col_widths(t_index, [0.8, 5.0, 1.0])

    idx_headers = ["Sr. No.", "Chapter / Topic Name", "Page No."]
    for i, h in enumerate(idx_headers):
        cell = t_index.cell(0, i)
        cell.text = h
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(10)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_margins(cell, top=70, bottom=70, left=90, right=90)

    index_data = [
        ["1", "Acknowledgement", "3"],
        ["2", "Abstract", "3"],
        ["3", "Index / Table of Contents", "4"],
        ["4", "CHAPTER 1: INTRODUCTION", "5"],
        ["5", "CHAPTER 2: LITERATURE REVIEW AND SYSTEM COMPARISON", "6"],
        ["6", "CHAPTER 3: REQUIREMENT ANALYSIS AND SPECIFICATION", "7"],
        ["7", "CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE", "8"],
        ["8", "CHAPTER 5: USER INTERFACE AND WORKFLOW", "9"],
        ["9", "CHAPTER 6: CORE MODULES & SOURCE CODE IMPLEMENTATION", "10"],
        ["10", "CHAPTER 7: SYSTEM TESTING AND RESULTS", "12"],
        ["11", "CHAPTER 8: CONCLUSION AND FUTURE ENHANCEMENTS", "13"],
        ["12", "REFERENCES", "14"]
    ]

    for row_idx, row in enumerate(index_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 0 else 'FFFFFF'
        for col_idx, text in enumerate(row):
            cell = t_index.cell(row_idx, col_idx)
            cell.text = text
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_background(cell, bg)
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.5)
            if col_idx == 0 or col_idx == 2:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.runs[0].bold = True
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            set_cell_margins(cell, top=55, bottom=55, left=90, right=90)

    # Sub-section for List of Figures & Tables
    p_lof = doc.add_paragraph()
    p_lof.paragraph_format.space_before = Pt(14)
    p_lof.paragraph_format.space_after = Pt(4)
    r_lf = p_lof.add_run("LIST OF FIGURES & TABLES")
    r_lf.bold = True
    r_lf.font.size = Pt(11)
    r_lf.font.color.rgb = RGBColor(0x00, 0x38, 0x82)

    t_lof = doc.add_table(rows=6, cols=3)
    t_lof.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_lof, color="0747A6", sz="8")
    set_col_widths(t_lof, [1.0, 4.8, 1.0])

    lof_headers = ["Item No.", "Figure / Table Caption", "Page No."]
    for i, h in enumerate(lof_headers):
        cell = t_lof.cell(0, i)
        cell.text = h
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_background(cell, '0747A6')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    lof_data = [
        ["Table 2.1", "Comparative Analysis Matrix (Jira vs Trello vs Asana vs Proposed)", "6"],
        ["Table 3.1", "Hardware and Software Requirements Specification", "7"],
        ["Figure 4.1", "System Architecture and Component Hierarchy Diagram", "8"],
        ["Figure 5.1", "Agile Issue Lifecycle and State Transition Workflow Diagram", "9"],
        ["Figure 5.2", "Interactive Kanban Board Interface and Task Card Visual Layout", "9"]
    ]
    for row_idx, row in enumerate(lof_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 0 else 'FFFFFF'
        for col_idx, text in enumerate(row):
            cell = t_lof.cell(row_idx, col_idx)
            cell.text = text
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_background(cell, bg)
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.0)
            if col_idx == 0 or col_idx == 2:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.runs[0].bold = True
            set_cell_margins(cell, top=50, bottom=50, left=80, right=80)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 5: CHAPTER 1: INTRODUCTION
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 1: INTRODUCTION")
    add_paragraph("Agile software development has transformed how teams plan, build, and deliver software by emphasizing iterative progress, continuous feedback, and visual work management. The Kanban method serves as the central visual tool in agile development, mapping tasks into distinct stages such as To Do, In Progress, In Review, and Done. By visualizing work as interactive cards moving across workflow columns, teams can identify progress bottlenecks, allocate resources efficiently, and prevent task overloading.")
    add_paragraph("While standard commercial platforms like Atlassian Jira provide extensive enterprise capabilities, their complex client-server architectures introduce noticeable operational friction for student teams, independent developers, and fast-paced agile projects. Every interaction—such as dragging a task card between columns, updating priority badges, or adding comments—requires remote database round-trips over HTTP. This reliance creates network latency, exposes internal task metadata to third-party cloud servers, and renders tools completely inaccessible during network interruptions.")
    add_paragraph("This project solves these limitations by implementing a lightweight, zero-backend Agile Task and Issue Management System engineered with React.js and modern client-side storage technologies. The project delivers visual and operational parity with enterprise Kanban workflows without requiring server setups, database installations, or ongoing operational costs. Key deliverables include full task lifecycle management (Create, Read, Update, Delete), real-time drag-and-drop status transitions, dynamic team member assignment with relational deletion guards, multi-parameter search and filtering, and automatic synchronization with the browser LocalStorage API.")

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 6: CHAPTER 2: LITERATURE REVIEW AND SYSTEM COMPARISON
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 2: LITERATURE REVIEW AND SYSTEM COMPARISON")
    add_paragraph("A comprehensive study of existing project management tools was conducted to understand architectural patterns and trade-offs. Enterprise solutions like Atlassian Jira provide advanced workflow customizations and JQL query syntax but suffer from heavy JavaScript bundles, high server resource consumption, and complex administrative setups that create friction for small teams. Lightweight tools such as Trello offer clean visual boards but lack built-in support for essential software engineering attributes like story point estimates, issue type categorization, and subtask completion tracking without third-party plugins. Cloud-hosted tools like Asana strictly require active internet connections, preventing offline usage.")
    add_paragraph("The proposed system overcomes these constraints by implementing a client-side architecture that runs directly in any modern web browser. State updates execute synchronously in virtual memory and write automatically to browser storage, eliminating network latency and ensuring 100% data privacy.")

    # Table: System Comparison Matrix
    t_comp = doc.add_table(rows=8, cols=5)
    t_comp.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_comp, color="0052CC", sz="6")
    set_col_widths(t_comp, [1.3, 1.3, 1.1, 1.1, 2.0])

    comp_headers = ["Parameter", "Atlassian Jira", "Trello", "Asana", "Proposed React System"]
    for i, h in enumerate(comp_headers):
        cell = t_comp.cell(0, i)
        cell.text = h
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    comp_data = [
        ["Architecture", "Microservices & Cloud DB", "Node.js & MongoDB", "Cloud Multi-tenant", "Client-Side SPA (Vite + React)"],
        ["Persistence", "PostgreSQL / Cloud DB", "Cloud Storage / S3", "MySQL / AWS DB", "Browser LocalStorage API"],
        ["Offline Usability", "Not Supported", "Read-only Cache", "Not Supported", "100% Fully Functional Offline"],
        ["Latency", "150ms – 600ms / action", "100ms – 300ms / action", "120ms – 400ms / action", "0ms (Synchronous In-Memory)"],
        ["Setup Overhead", "High (Admin Setup)", "Moderate", "Moderate", "Zero (Instant Browser Access)"],
        ["Hosting Cost", "Subscription / Server Fees", "Subscription / Plugins", "Subscription Fees", "Zero (Completely Serverless)"],
        ["Data Privacy", "Third-party Cloud", "Third-party Cloud", "Third-party Cloud", "100% Client-Owned Local Data"]
    ]
    for row_idx, row in enumerate(comp_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 0 else 'FFFFFF'
        for col_idx, text in enumerate(row):
            cell = t_comp.cell(row_idx, col_idx)
            cell.text = text
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_background(cell, bg)
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.0)
            if col_idx == 4:
                p.runs[0].bold = True
                set_cell_background(cell, 'F0FDF4')
            set_cell_margins(cell, top=50, bottom=50, left=80, right=80)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 7: CHAPTER 3: REQUIREMENT ANALYSIS AND SPECIFICATION
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 3: REQUIREMENT ANALYSIS AND SPECIFICATION")
    add_paragraph("The functional specifications define full issue lifecycle operations, including generating sequential issue identifiers (e.g., KAN-101), configuring detailed summaries, categorizing issue types (Story, Task, Bug), and assigning story points, priority ratings, due dates, tags, and checklist subtasks. The board interface requires interactive drag-and-drop transitions across workflow columns (To Do, In Progress, In Review, Done) with visual hover cues and celebratory confetti triggers upon task completion. The system also requires a dynamic team directory supporting member creation, email validation, avatar color assignment, and deletion guards that prevent removing users who have active assigned tasks.")

    # Table: Requirements Specification
    t_req = doc.add_table(rows=10, cols=4)
    t_req.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_req, color="0052CC", sz="6")
    set_col_widths(t_req, [1.1, 1.6, 1.9, 2.2])

    req_headers = ["Category", "Specification Item", "Minimum Requirement", "Recommended Specification"]
    for i, h in enumerate(req_headers):
        cell = t_req.cell(0, i)
        cell.text = h
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    req_data = [
        ["Hardware", "Processor", "Dual-Core CPU @ 2.0 GHz", "Quad-Core Intel i5 / AMD Ryzen 5+"],
        ["Hardware", "Memory (RAM)", "4 GB DDR4", "8 GB – 16 GB DDR4/DDR5"],
        ["Hardware", "Storage Space", "500 MB Free Space", "2 GB Free SSD Space"],
        ["Hardware", "Display Resolution", "1366 x 768 Pixels", "1920 x 1080 Pixels (Full HD)"],
        ["Software", "Operating System", "Windows 10 / Ubuntu / macOS", "Windows 11 / Linux / macOS"],
        ["Software", "Runtime Engine", "Node.js v18.x LTS", "Node.js v20.x LTS or higher"],
        ["Software", "Package Manager", "npm v9.x or yarn", "npm v10.x"],
        ["Software", "Frontend Stack", "React.js 18 / 19", "React.js 19 with Vite Engine"],
        ["Software", "Target Browser", "Chrome 90+, Firefox 88+, Edge", "Modern Evergreen Web Browser"]
    ]
    for row_idx, row in enumerate(req_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 0 else 'FFFFFF'
        for col_idx, text in enumerate(row):
            cell = t_req.cell(row_idx, col_idx)
            cell.text = text
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_background(cell, bg)
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.0)
            set_cell_margins(cell, top=50, bottom=50, left=80, right=80)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 8: CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE")
    add_paragraph("The application architecture implements a unidirectional data flow centered on a global React Context provider (BoardContext). When the application loads, lazy state initializers evaluate LocalStorage keys to hydrate in-memory state or seed default collections (DEFAULT_USERS, INITIAL_TASKS). Modular UI components consume state and dispatch memoized actions without prop drilling.")

    add_embedded_image(path_arch, "Figure 4.1: System Architecture and Component Hierarchy Diagram", width_inches=5.3)

    add_paragraph("Data normalization is maintained using structured JSON entity schemas. The User Entity schema (jira_users) stores user identifiers (USR-101), full names, email addresses, and avatar color codes. The Task Entity schema (jira_kanban_tasks_v3) stores issue identifiers (KAN-101), summaries, descriptions, active column identifiers, issue types, priority rankings, assignee identifiers, story points, due dates, subtask checklist items, and timestamped activity logs.")

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 9: CHAPTER 5: USER INTERFACE AND WORKFLOW
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 5: USER INTERFACE AND WORKFLOW")
    add_paragraph("The user interface adheres to Jira design tokens, featuring responsive layouts, accessible typography, and smooth transitions. The main board view organizes cards into four distinct workflow columns: To Do, In Progress, In Review, and Done. Using native HTML5 Drag-and-Drop event handlers (onDragStart, onDragOver, onDrop), users can reposition cards fluidly across columns with immediate visual feedback.")

    add_embedded_image(path_work, "Figure 5.1: Agile Issue Lifecycle and State Transition Workflow Diagram", width_inches=5.2)
    add_embedded_image(path_ui, "Figure 5.2: Interactive Kanban Board Interface and Task Card Visual Layout", width_inches=5.2)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 10: CHAPTER 6: CORE MODULES & SOURCE CODE IMPLEMENTATION
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 6: CORE MODULES & SOURCE CODE IMPLEMENTATION")
    add_paragraph("This chapter presents the core technical implementations of the system, showcasing reactive state persistence, relational team management, native drag-and-drop mechanics, and multi-parameter search filtering.")

    # Program 6.1: BoardContext
    code_context = """// Module: src/context/BoardContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_TASKS, DEFAULT_USERS, STORAGE_KEYS } from '../constants/data';

const BoardContext = createContext(null);

export function BoardProvider({ children }) {
  // 1. Lazy State Hydration from Browser LocalStorage
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch { return INITIAL_TASKS; }
  });

  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch { return DEFAULT_USERS; }
  });

  // 2. Synchronous Transactional Persistence Effect
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks)); }
    catch (e) { console.error('LocalStorage write error:', e); }
  }, [tasks]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); }
    catch (e) { console.error('Users write error:', e); }
  }, [users]);

  // 3. Memoized Atomic Task Movement Action
  const moveTask = useCallback((taskId, targetColumnId) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, status: targetColumnId, updatedAt: new Date().toISOString() } : t
    ));
  }, []);

  return (
    <BoardContext.Provider value={{ tasks, setTasks, users, setUsers, moveTask }}>
      {children}
    </BoardContext.Provider>
  );
}"""
    add_code_snippet("Program 6.1: BoardContext.jsx - Global State & LocalStorage Persistence Engine", code_context)

    # Program 6.2: UserModal
    code_user = """// Module: src/components/UserModal.jsx (Team Registry & Deletion Guard)
export function UserModal({ isOpen, onClose }) {
  const { users, setUsers, tasks } = useBoard();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [color, setColor] = useState('#3B82F6');

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const nextNum = users.length > 0 
      ? Math.max(...users.map(u => parseInt(u.id.replace('USR-', '')) || 100)) + 1 
      : 101;
    const newUser = { id: `USR-${nextNum}`, name: name.trim(), email: email.trim().toLowerCase(), color };
    setUsers(prev => [...prev, newUser]);
    setName(''); setEmail('');
  };

  const handleDeleteUser = (userId) => {
    // Relational Integrity Guard: Prevent deleting user with active tasks
    const hasAssignedTasks = tasks.some(t => t.assigneeId === userId);
    if (hasAssignedTasks) {
      alert('Cannot delete team member! User currently has active assigned tasks.');
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== userId));
  };
}"""
    add_code_snippet("Program 6.2: UserModal.jsx - Dynamic User Schema & Deletion Guard Logic", code_user)

    # Program 6.3: TaskCard
    code_card = """// Module: src/components/board/TaskCard.jsx (Native HTML5 Drag & Drop)
export function TaskCard({ task, onOpenDetails }) {
  const { users } = useBoard();
  const assignee = users.find(u => u.id === task.assigneeId) || { name: 'Unassigned', color: '#94A3B8' };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onOpenDetails(task)}
      className="bg-white dark:bg-slate-800 rounded-lg p-3 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing border border-slate-200 transition-all"
    >
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>{task.key}</span>
        <PriorityBadge priority={task.priority} />
      </div>
      <h4 className="text-sm font-medium text-slate-800 mt-1">{task.title}</h4>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{task.storyPoints} pts</span>
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: assignee.color }}>
          {getInitials(assignee.name)}
        </div>
      </div>
    </div>
  );
}"""
    add_code_snippet("Program 6.3: TaskCard.jsx - Native HTML5 Drag Event Handler & Token Rendering", code_card)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 11: CHAPTER 7: SYSTEM TESTING AND RESULTS
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 7: SYSTEM TESTING AND RESULTS")
    add_paragraph("The system underwent thorough functional testing, input boundary validation, and session persistence checks across modern web browsers including Google Chrome, Mozilla Firefox, and Microsoft Edge. Testing verified critical user flows such as task creation, drag-and-drop column movements, dynamic team member additions, deletion protection mechanisms, multi-criteria filtering, and state recovery after browser hard refreshes.")

    # Table: Test Cases Matrix
    t_test = doc.add_table(rows=8, cols=6)
    t_test.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t_test, color="0052CC", sz="6")
    set_col_widths(t_test, [0.7, 1.4, 1.5, 1.4, 1.3, 0.5])

    test_headers = ["Test ID", "Test Scenario", "Execution Steps", "Expected Result", "Actual Result", "Status"]
    for i, h in enumerate(test_headers):
        cell = t_test.cell(0, i)
        cell.text = h
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.0)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        set_cell_margins(cell, top=60, bottom=60, left=70, right=70)

    test_data = [
        ["TC-01", "Create Issue with valid metadata", "1. Click Create button.\n2. Enter Title, Priority, Assignee.\n3. Submit form.", "Card appended to To Do column and saved in storage.", "Card created immediately with tokens and persisted.", "PASS"],
        ["TC-02", "Drag & Drop column transition", "1. Grab card from To Do.\n2. Drag across to In Progress.\n3. Release mouse.", "Card moves to target column; storage key updates.", "Smooth 60-FPS transition; state updated without reload.", "PASS"],
        ["TC-03", "Completion celebration trigger", "1. Drag active card into Done column.", "Confetti animation fires; sprint metric increments.", "Canvas confetti renders smoothly; stats update.", "PASS"],
        ["TC-04", "Add Member via UserModal", "1. Open Manage Team.\n2. Enter Name, Email, Color.\n3. Click Add Member.", "Member gets USR-105 key; initials avatar renders.", "User added to jira_users; dropdowns update.", "PASS"],
        ["TC-05", "Deletion guard for assigned user", "1. Open Manage Team.\n2. Click Delete on user with active tasks.", "System blocks deletion and displays warning notification.", "Error alert displays; deletion is prevented.", "PASS"],
        ["TC-06", "Multi-criteria filtering", "1. Set Priority to High.\n2. Set Assignee to Alex.\n3. Search Docker.", "Board displays only issues matching all criteria.", "Filter correctly evaluates intersection of conditions.", "PASS"],
        ["TC-07", "Browser refresh persistence", "1. Create task and change column.\n2. Hard refresh browser (Ctrl+Shift+R).", "Application rehydrates exact board state from storage.", "All data rehydrated identically from LocalStorage.", "PASS"]
    ]
    for row_idx, row in enumerate(test_data, start=1):
        bg = 'F8FAFC' if row_idx % 2 == 0 else 'FFFFFF'
        for col_idx, text in enumerate(row):
            cell = t_test.cell(row_idx, col_idx)
            cell.text = text
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_background(cell, bg)
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(8.5)
            if col_idx == 5:
                p.runs[0].bold = True
                p.runs[0].font.color.rgb = RGBColor(0x15, 0x80, 0x3D)
                set_cell_background(cell, 'F0FDF4')
            set_cell_margins(cell, top=45, bottom=45, left=70, right=70)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PAGE 12: CHAPTER 8: CONCLUSION AND FUTURE ENHANCEMENTS
    # -------------------------------------------------------------
    add_chapter_heading("CHAPTER 8: CONCLUSION AND FUTURE ENHANCEMENTS")
    add_paragraph("The Phase-1 implementation demonstrates that a client-side Agile Task and Issue Management System built with React.js and LocalStorage provides a responsive, zero-latency desktop user experience without requiring server infrastructure. By eliminating network round-trips and backend dependencies, the system delivers an efficient, privacy-focused task management tool tailored for agile workflows.")
    add_paragraph("Future enhancements in Phase-2 will focus on adding hybrid cloud synchronization using Node.js and MongoDB, enabling real-time multi-user collaboration via WebSockets, and providing automated sprint velocity charts and export capabilities for Jira and GitHub interoperability.")

    # -------------------------------------------------------------
    # REFERENCES (Flows naturally after conclusion without awkward page break)
    # -------------------------------------------------------------
    add_chapter_heading("REFERENCES")
    refs = [
        "[1] React Documentation Team, “React – A JavaScript library for building user interfaces,” Meta Open Source, 2026. [Online]. Available: https://react.dev/",
        "[2] MDN Web Docs, “Web Storage API: Window.localStorage,” Mozilla Developer Network, 2025. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
        "[3] MDN Web Docs, “HTML Drag and Drop API,” Mozilla Developer Network, 2025. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API",
        "[4] Tailwind Labs, “Tailwind CSS Documentation and Design Engine,” Tailwind Labs Inc., 2026. [Online]. Available: https://tailwindcss.com/",
        "[5] K. Beck et al., “The Agile Manifesto,” Agile Alliance, 2001. [Online]. Available: https://agilemanifesto.org/"
    ]
    for r in refs:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(5)
        run = p.add_run(r)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(10.5)

    target_files = [
        "g:/project/task_managment/BSc_Project_Report_Browser_Agile_Jira_Updated.docx",
        "g:/project/task_managment/BSc_Project_Report_Browser_Agile_Jira.docx",
        "g:/project/task_managment/Major_Project_Phase_1_Report_Final.docx",
        "g:/project/task_managment/Major_Project_Phase_1_Report.docx"
    ]
    saved_any = False
    for tf in target_files:
        try:
            doc.save(tf)
            print(f"Successfully generated and saved: {tf}")
            saved_any = True
        except PermissionError:
            print(f"Could not overwrite '{tf}' (File is currently open in Microsoft Word).")
        except Exception as ex:
            print(f"Error saving '{tf}': {ex}")

    if not saved_any:
        fallback = "g:/project/task_managment/Project_Report_With_Code_And_Columns.docx"
        doc.save(fallback)
        print(f"Saved to fallback file: {fallback}")

if __name__ == "__main__":
    build_word_report()
