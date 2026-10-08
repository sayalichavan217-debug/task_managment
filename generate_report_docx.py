import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def create_report():
    doc = docx.Document()

    # Set standard 1-inch margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # Set default style font
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Times New Roman'
    font.size = Pt(12)
    font.color.rgb = RGBColor(0x11, 0x18, 0x27)

    def set_cell_background(cell, fill_hex):
        shading_elm = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
        cell._tc.get_or_add_tcPr().append(shading_elm)

    def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
        tcPr.append(tcMar)

    def add_chapter_title(title_text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(18)
        p.paragraph_format.space_after = Pt(10)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(title_text)
        run.bold = True
        run.font.size = Pt(16)
        run.font.name = 'Times New Roman'
        run.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

    def add_body_paragraph(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.line_spacing = 1.25
        p.paragraph_format.space_after = Pt(8)
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        return p

    def add_image_placeholder(figure_text):
        table = doc.add_table(rows=1, cols=1)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = table.cell(0, 0)
        cell.width = Inches(6.5)
        set_cell_background(cell, 'F1F5F9')
        set_cell_margins(cell, top=180, bottom=180, left=200, right=200)

        # Border styling
        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:top w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/><w:bottom w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/><w:left w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/><w:right w:val="dashed" w:sz="12" w:space="0" w:color="0052CC"/></w:tcBorders>')
        tcPr.append(borders)

        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.space_after = Pt(6)
        run = p.add_run(figure_text)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(11)
        run.font.color.rgb = RGBColor(0x00, 0x52, 0xCC)

        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    def add_code_block(code_text):
        table = doc.add_table(rows=1, cols=1)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = table.cell(0, 0)
        cell.width = Inches(6.5)
        set_cell_background(cell, 'F8FAFC')
        set_cell_margins(cell, top=120, bottom=120, left=160, right=160)

        tcPr = cell._tc.get_or_add_tcPr()
        borders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:left w:val="single" w:sz="18" w:space="0" w:color="0052CC"/><w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/></w:tcBorders>')
        tcPr.append(borders)

        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        run = p.add_run(code_text)
        run.font.name = 'Courier New'
        run.font.size = Pt(9.5)
        run.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

        doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # -------------------------------------------------------------
    # 1. TITLE PAGE
    # -------------------------------------------------------------
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(20)
    p_title.paragraph_format.space_after = Pt(14)
    r = p_title.add_run("BROWSER-BASED AGILE TASK AND ISSUE MANAGEMENT SYSTEM USING REACT.JS AND CLIENT-SIDE STORAGE")
    r.bold = True
    r.font.size = Pt(18)
    r.font.name = 'Times New Roman'
    r.font.color.rgb = RGBColor(0x00, 0x52, 0xCC)

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(18)
    r_sub = p_sub.add_run("A Major Project Phase-1 Report (Fifth Semester)\nSubmitted in partial fulfillment of the requirements for the degree of\nBACHELOR OF TECHNOLOGY / BACHELOR OF ENGINEERING\nIN\nCOMPUTER SCIENCE AND ENGINEERING / INFORMATION TECHNOLOGY\n(Under National Education Policy – NEP 2020 Curriculum Framework)")
    r_sub.font.size = Pt(11)
    r_sub.italic = True

    p_by = doc.add_paragraph()
    p_by.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by.paragraph_format.space_before = Pt(10)
    p_by.paragraph_format.space_after = Pt(6)
    r_by = p_by.add_run("Submitted by:")
    r_by.bold = True

    # Student Table
    t_students = doc.add_table(rows=4, cols=3)
    t_students.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["Student Name", "Permanent Registration Number (PRN)", "Roll Number"]
    for i, h in enumerate(headers):
        cell = t_students.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    data_students = [
        ["[Student Full Name]", "[PRN Number / University ID]", "[Class Roll No.]"],
        ["[Team Member 2 Name]", "[PRN Number / University ID]", "[Class Roll No.]"],
        ["[Team Member 3 Name]", "[PRN Number / University ID]", "[Class Roll No.]"]
    ]
    for row_idx, row_data in enumerate(data_students, start=1):
        for col_idx, text in enumerate(row_data):
            cell = t_students.cell(row_idx, col_idx)
            cell.text = text
            cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)

    p_guide = doc.add_paragraph()
    p_guide.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_guide.paragraph_format.space_before = Pt(20)
    p_guide.paragraph_format.space_after = Pt(4)
    r_g = p_guide.add_run("Under the Guidance of:\n")
    r_g.font.size = Pt(11)
    r_gn = p_guide.add_run("[Prof. Guide Name]\n")
    r_gn.bold = True
    r_gn.font.size = Pt(12)
    r_gd = p_guide.add_run("Department of Computer Science and Engineering")
    r_gd.font.size = Pt(11)

    p_dept = doc.add_paragraph()
    p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_dept.paragraph_format.space_before = Pt(24)
    r_dept = p_dept.add_run("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\n[NAME OF THE INSTITUTION / COLLEGE / UNIVERSITY]\n[City, State, PIN Code]\nACADEMIC YEAR: 2026–2027")
    r_dept.bold = True
    r_dept.font.size = Pt(11.5)

    doc.add_page_break()

    # -------------------------------------------------------------
    # 2. CERTIFICATE
    # -------------------------------------------------------------
    add_chapter_title("CERTIFICATE")
    add_body_paragraph("This is to certify that the Phase-1 Project Report entitled \"Browser-Based Agile Task and Issue Management System using React.js and Client-Side Storage\" is a bona fide record of work carried out by [Student Full Name] (PRN: [PRN Number]), [Team Member 2 Name] (PRN: [PRN Number]), and [Team Member 3 Name] (PRN: [PRN Number]) under my supervision and guidance in partial fulfillment of the requirements for the award of the Degree of Bachelor of Technology / Bachelor of Engineering in Computer Science and Engineering during the academic year 2026–2027.")
    add_body_paragraph("To the best of our knowledge, the results embodied in this report have not been submitted to any other University or Institute for the award of any degree or diploma.")

    p_sig_space = doc.add_paragraph()
    p_sig_space.paragraph_format.space_before = Pt(40)

    t_sigs = doc.add_table(rows=1, cols=3)
    t_sigs.alignment = WD_TABLE_ALIGNMENT.CENTER
    sig_titles = [
        "___________________________\n[Prof. Guide Name]\nProject Guide",
        "___________________________\n[Prof. Coordinator Name]\nProject Coordinator",
        "___________________________\n[Dr. HOD Name]\nHead of the Department"
    ]
    for i, s in enumerate(sig_titles):
        cell = t_sigs.cell(0, i)
        cell.text = s
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].font.size = Pt(10.5)

    p_ext = doc.add_paragraph()
    p_ext.paragraph_format.space_before = Pt(30)
    p_ext.add_run("External Examiner Signature: ___________________________\nDate: [DD/MM/YYYY]\nPlace: [City Name]")

    doc.add_page_break()

    # -------------------------------------------------------------
    # 3. ABSTRACT
    # -------------------------------------------------------------
    add_chapter_title("ABSTRACT")
    add_body_paragraph("Agile project management and Kanban workflows have become foundational practices in modern software engineering, providing cross-functional teams with continuous visual feedback on work-in-progress, task dependencies, and sprint deliverables. However, standard commercial project tracking systems such as Atlassian Jira, Trello, and Asana are built upon multi-tenant cloud backends that introduce network round-trip latencies, require elaborate server configurations, enforce user licensing costs, and prevent seamless offline execution. This project presents the design, architectural formulation, and implementation of a client-side, zero-backend Agile Task and Issue Management System developed with React.js, Tailwind CSS, and the browser-native LocalStorage Web API.")
    add_body_paragraph("The system utilizes React's component-driven architecture, combining custom context providers and modern hooks with the native HTML5 Drag-and-Drop API to deliver a smooth 60-frames-per-second desktop user experience. Structured issue entities—encompassing titles, descriptions, issue types (Story, Task, Bug), priority tiers, story point valuations, subtask checklists, and activity comments—alongside dynamic team member profiles are stored and synchronized transactionally in browser storage under normalized JSON keys. By eliminating remote runtime network calls, the system guarantees zero-latency state transitions, absolute local data privacy, and full offline accessibility. A comprehensive test suite validates the functional correctness, relational integrity, multi-dimensional filtering, and data persistence across browser sessions.")
    
    p_kw = doc.add_paragraph()
    p_kw.paragraph_format.space_before = Pt(8)
    r_kwh = p_kw.add_run("Keywords: ")
    r_kwh.bold = True
    p_kw.add_run("Agile Kanban Board, React.js, Client-Side Persistence, LocalStorage API, HTML5 Drag and Drop, Serverless Architecture.")

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 1: INTRODUCTION
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 1: INTRODUCTION")
    add_body_paragraph("Modern software engineering heavily relies on agile methodologies, with Kanban boards serving as the visual core for tracking issues across discrete lifecycle stages such as To Do, In Progress, In Review, and Done. By presenting work items as movable interactive cards, teams can regulate work-in-progress limits, eliminate development bottlenecks, and foster transparent collaboration. While enterprise platforms like Atlassian Jira and Azure DevOps provide extensive issue-tracking capabilities, their heavy client-server architectures introduce significant friction for individual developers, student teams, and rapid prototyping workflows. Every status update, card movement, and priority tag change in conventional tools requires remote database transactions over HTTP, creating noticeable latency and rendering tools unusable during network outages.")
    add_body_paragraph("This project addresses these challenges by developing a high-performance, browser-executable Agile Task and Issue Management System built with React.js, modern CSS design tokens, and client-side browser storage. The primary objective is to replicate the usability paradigms and visual polish of enterprise Kanban platforms without introducing server hosting dependencies or subscription overheads. The core scope of Phase-1 encompasses full task lifecycle operations (Create, Read, Update, Delete), real-time drag-and-drop state transitions, dynamic team member management with initials extraction and safe deletion checks, multi-parameter searching and filtering, sprint analytics, and automated synchronization with the browser LocalStorage API.")

    # -------------------------------------------------------------
    # CHAPTER 2: LITERATURE REVIEW AND SYSTEM COMPARISON
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 2: LITERATURE REVIEW AND SYSTEM COMPARISON")
    add_body_paragraph("A review of existing project management platforms reveals distinct architectural trade-offs between feature depth, operational complexity, and network dependency. Enterprise issue trackers such as Atlassian Jira offer sophisticated query languages and workflow configurations but suffer from substantial DOM overhead, complex onboarding requirements, and high hosting or subscription fees. Lightweight solutions such as Trello provide intuitive visual boards but lack out-of-the-box support for granular software engineering metadata like story points, multi-tiered issue types, and built-in sprint burn-down analytics without third-party plugins. Similarly, platforms like Asana enforce strict cloud boundaries, leaving users with zero operational capability in offline or low-bandwidth environments.")
    add_body_paragraph("The proposed system addresses these gaps by implementing a zero-backend, client-first architecture that executes entirely inside the user's web browser. All board state operations execute synchronously in virtual memory and persist automatically to the browser storage engine, delivering an instantaneous user experience with complete data privacy.")

    # Comparison Table
    t_comp = doc.add_table(rows=8, cols=5)
    t_comp.alignment = WD_TABLE_ALIGNMENT.CENTER
    comp_headers = ["Architectural Parameter", "Atlassian Jira", "Trello", "Asana", "Proposed React-Based System"]
    for i, h in enumerate(comp_headers):
        cell = t_comp.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    comp_data = [
        ["Hosting Model", "Cloud / Enterprise Server", "Multi-tenant Cloud", "Multi-tenant Cloud", "Client-Side Single Page App (SPA)"],
        ["Backend Dependency", "Microservices & Database", "Node.js & Distributed DB", "Node.js & Multi-region DB", "Zero Backend / Serverless Sandbox"],
        ["Persistence Engine", "PostgreSQL / Oracle", "MongoDB / AWS S3", "MySQL / DynamoDB", "Browser LocalStorage API (JSON)"],
        ["Offline Usability", "Completely Unsupported", "Read-only Mobile Cache", "Completely Unsupported", "100% Fully Functional Offline"],
        ["Network Latency", "150ms – 600ms per action", "100ms – 300ms per action", "120ms – 400ms per action", "0ms (Synchronous In-Memory)"],
        ["Setup Overhead", "High (Admin Configuration)", "Moderate", "Moderate", "Zero (Instant browser launch)"],
        ["Data Privacy", "Stored on 3rd-party servers", "Stored on 3rd-party servers", "Stored on 3rd-party servers", "100% Client-Owned Local Data"]
    ]
    for row_idx, row in enumerate(comp_data, start=1):
        for col_idx, text in enumerate(row):
            cell = t_comp.cell(row_idx, col_idx)
            cell.text = text
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.0)
            if col_idx == 4:
                p.runs[0].bold = True
                set_cell_background(cell, 'F0FDF4')
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # -------------------------------------------------------------
    # CHAPTER 3: REQUIREMENT ANALYSIS AND METHODOLOGY
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 3: REQUIREMENT ANALYSIS AND METHODOLOGY")
    add_body_paragraph("The functional specifications of the system require end-to-end task lifecycle management, including generating unique issue keys (e.g., KAN-101), configuring descriptions, selecting issue types (Story, Task, Bug), and assigning story points, priorities, due dates, and checklist subtasks. The interactive board demands smooth drag-and-drop status transitions across columns with visual drop-zone feedback and celebratory milestone animations. The system must also support a dynamic team directory where members with unique identifiers (e.g., USR-101), custom avatar colors, and validated email addresses can be assigned to tasks, with safeguards preventing the deletion of members who have active assigned work. Non-functional requirements emphasize maintaining 60 FPS UI rendering, sub-16 millisecond state dispatch times, safe JSON serialization error handling, and full WCAG AA contrast compliance across Light and Dark themes.")

    # Requirements Table
    t_req = doc.add_table(rows=10, cols=4)
    t_req.alignment = WD_TABLE_ALIGNMENT.CENTER
    req_headers = ["Category", "Specification Item", "Minimum Requirement", "Recommended Specification"]
    for i, h in enumerate(req_headers):
        cell = t_req.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    req_data = [
        ["Hardware", "Processor", "Dual-Core CPU @ 2.0 GHz", "Quad-Core Intel i5 / Ryzen 5 or higher"],
        ["Hardware", "System Memory (RAM)", "4 GB DDR4", "8 GB – 16 GB DDR4/DDR5"],
        ["Hardware", "Disk Space", "500 MB free space", "2 GB free SSD space"],
        ["Hardware", "Display Resolution", "1366 x 768 pixels", "1920 x 1080 pixels (Full HD)"],
        ["Software", "Operating System", "Windows 10 / Ubuntu / macOS", "Windows 11 / Linux / macOS Monterey+"],
        ["Software", "Runtime Environment", "Node.js v18.x LTS", "Node.js v20.x LTS or higher"],
        ["Software", "Package Manager", "npm v9.x or yarn v1.22.x", "npm v10.x"],
        ["Software", "Frontend Framework", "React.js 18 / 19", "React.js 19 with Vite Build Engine"],
        ["Software", "Web Browser", "Chrome 90+, Firefox 88+, Edge 90+", "Modern Evergreen Browser (Chrome / Edge)"]
    ]
    for row_idx, row in enumerate(req_data, start=1):
        for col_idx, text in enumerate(row):
            cell = t_req.cell(row_idx, col_idx)
            cell.text = text
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(9.0)
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)
    add_body_paragraph("The project development followed an Agile Kanban Software Development Life Cycle (SDLC). Development was divided into iterative sprint cycles focused on architectural scaffolding and state design, native drag-and-drop event binding and modal development, and team member management, dynamic filtering, sprint analytics, and validation.")

    # -------------------------------------------------------------
    # CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 4: SYSTEM DESIGN AND ARCHITECTURE")
    add_body_paragraph("The application architecture follows a unidirectional data flow pattern centered around a shared React Context provider (BoardContext). The root component mounts the state provider, which initializes task, column, user, and theme states directly from LocalStorage using lazy initializers. Presentation components—including the top navigation bar, collapsible sidebar, Kanban board columns, task cards, analytics dashboard, and modal dialogs—consume state and dispatch memoized actions without prop drilling.")

    add_image_placeholder("[IMAGE: Figure 4.1 - Component Hierarchy and System Architecture Diagram]")
    add_image_placeholder("[IMAGE: Figure 4.2 - Data Flow and LocalStorage Synchronization Cycle]")

    add_body_paragraph("Data normalization is enforced through structured JSON entity models. The User entity schema (jira_users) encapsulates the member identifier, full name, email address, and avatar theme color. The Task entity schema (jira_kanban_tasks_v3) encapsulates the issue identifier, title, description, active column stage, issue type, priority level, assignee identifier, tag array, story points, due date, subtask checklists, and timestamped activity logs.")

    add_code_block("""// Task Entity Schema (jira_kanban_tasks_v3)
{
  "id": "KAN-101",
  "title": "Implement OAuth2 PKCE token refresh rotation",
  "description": "Ensure sliding token rotation without forcing user logouts.",
  "columnId": "todo",
  "issueType": "story",
  "priority": "high",
  "assigneeId": "USR-101",
  "assignee": "Sarah Connor",
  "tags": ["Security", "Auth", "Backend"],
  "storyPoints": 5,
  "dueDate": "2026-10-15",
  "subtasks": [
    { "id": "sub-1", "title": "Add refresh token handler", "completed": true }
  ],
  "comments": [
    { "id": "c-1", "author": "Sarah Connor", "text": "SOC2 verified", "createdAt": "2026-10-04T10:30:00Z" }
  ],
  "createdAt": "2026-10-01T09:00:00.000Z",
  "updatedAt": "2026-10-04T10:30:00.000Z"
}""")

    add_code_block("""// User Entity Schema (jira_users)
{
  "id": "USR-101",
  "name": "Sarah Connor",
  "email": "sarah.c@jira.internal",
  "color": "#7C3AED"
}""")

    # -------------------------------------------------------------
    # CHAPTER 5: IMPLEMENTATION DETAILS
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 5: IMPLEMENTATION DETAILS")
    add_body_paragraph("The implementation utilizes modern React patterns to guarantee high performance, modularity, and clean state separation. The persistence layer relies on synchronized side-effect hooks (useEffect) coupled with defensive serialization logic wrapped in try-catch blocks to protect against storage quota exceptions and JSON corruption. When the application loads, lazy state initializers evaluate the storage keys and hydrate in-memory state or seed default mock data collections (DEFAULT_USERS, INITIAL_TASKS) if the storage is unpopulated.")

    add_image_placeholder("[IMAGE: Figure 5.1 - Kanban Board Interface with Drag and Drop in Action]")

    add_body_paragraph("Card movement is achieved using the native HTML5 Drag-and-Drop API rather than heavyweight third-party libraries, minimizing bundle size and ensuring responsive 60 FPS interactions. The TaskCard component attaches native onDragStart handlers that serialize the issue ID into the event data transfer object, while the KanbanColumn component listens for onDragOver and onDrop events to invoke the context-level moveTask handler, updating the card's column identifier and triggering celebratory canvas confetti upon moving a task to the Done column.")

    add_image_placeholder("[IMAGE: Figure 5.2 - Create and Edit Issue Modal Form]")
    add_image_placeholder("[IMAGE: Figure 5.3 - User and Team Management Modal]")

    add_body_paragraph("The multi-criteria filtering engine uses a memoized pipeline (useMemo) that evaluates search substrings against task titles, descriptions, identifiers, and tags while simultaneously applying boolean filters for priority, issue type, and dynamic assignees. The team management module (UserModal) allows workspace administrators to register new team members with auto-generated identifiers and custom or randomized color swatches, while enforcing relational validation to prevent the deletion of members who currently have active assigned tasks.")

    add_image_placeholder("[IMAGE: Figure 5.4 - Sprint Workload and Metrics Analytics Dashboard]")

    # -------------------------------------------------------------
    # CHAPTER 6: SYSTEM TESTING AND RESULTS
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 6: SYSTEM TESTING AND RESULTS")
    add_body_paragraph("Testing was performed using structured black-box functional testing, boundary value verification, and session persistence evaluations across multiple modern web browsers (Google Chrome, Mozilla Firefox, and Microsoft Edge). Test scenarios assessed core user workflows including issue creation, card repositioning, drag-and-drop status changes, team member additions, deletion protection mechanisms, multi-parameter filter evaluations, and state rehydration following browser hard refreshes.")

    # Test Cases Table
    t_test = doc.add_table(rows=8, cols=6)
    t_test.alignment = WD_TABLE_ALIGNMENT.CENTER
    test_headers = ["Test ID", "Test Scenario", "Test Execution Steps", "Expected System Result", "Actual Result", "Status"]
    for i, h in enumerate(test_headers):
        cell = t_test.cell(0, i)
        cell.text = h
        set_cell_background(cell, '0052CC')
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.runs[0].bold = True
        p.runs[0].font.size = Pt(9.0)
        p.runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    test_data = [
        ["TC-01", "Create new Issue with valid metadata", "1. Click 'Create' button.\n2. Enter Title, Priority 'High', Assignee.\n3. Submit form.", "Card appended to 'To Do' column and stored in localStorage.", "Issue created immediately with badges and stored.", "PASS"],
        ["TC-02", "Drag-and-Drop column transition", "1. Grab card from 'To Do'.\n2. Drag across to 'In Progress'.\n3. Release mouse.", "Card moves to target column; columnId updates in storage.", "Smooth 60-FPS transition; state updated without reload.", "PASS"],
        ["TC-03", "Completion celebration trigger", "1. Drag any active card into 'Done' column.", "Confetti animation fires; task completion metrics increment.", "Canvas confetti renders smoothly; stats pill updates.", "PASS"],
        ["TC-04", "Add new Team Member via UserModal", "1. Open 'Manage Team'.\n2. Enter Name, Email, Select Color.\n3. Click 'Add Member'.", "Member receives USR-105 key; initials avatar renders.", "User appended to jira_users and dropdowns updated.", "PASS"],
        ["TC-05", "Deletion guard for assigned user", "1. Open 'Manage Team'.\n2. Click Trash icon on member with active tasks.", "System blocks deletion and displays warning notification.", "Error alert displays; user deletion is prevented.", "PASS"],
        ["TC-06", "Multi-criteria simultaneous filtering", "1. Set Priority to 'High'.\n2. Set Assignee to 'Alex Morgan'.\n3. Search 'Docker'.", "Board displays only issues matching all three criteria.", "Filter correctly evaluates intersection of conditions.", "PASS"],
        ["TC-07", "Browser refresh persistence check", "1. Create custom task and move column.\n2. Hard refresh browser (Ctrl+Shift+R).", "Application rehydrates exact board state from storage.", "All data rehydrated identically from localStorage.", "PASS"]
    ]
    for row_idx, row in enumerate(test_data, start=1):
        for col_idx, text in enumerate(row):
            cell = t_test.cell(row_idx, col_idx)
            cell.text = text
            p = cell.paragraphs[0]
            p.runs[0].font.size = Pt(8.5)
            if col_idx == 5:
                p.runs[0].bold = True
                p.runs[0].font.color.rgb = RGBColor(0x15, 0x80, 0x3D)
                set_cell_background(cell, 'F0FDF4')
            set_cell_margins(cell, top=50, bottom=50, left=70, right=70)

    doc.add_paragraph().paragraph_format.space_after = Pt(8)

    # -------------------------------------------------------------
    # CHAPTER 7: CONCLUSION AND FUTURE SCOPE
    # -------------------------------------------------------------
    add_chapter_title("CHAPTER 7: CONCLUSION AND FUTURE SCOPE")
    add_body_paragraph("The Phase-1 implementation demonstrates that a fully client-side, browser-based Agile Task Management System built with React.js and LocalStorage can deliver an interactive, zero-latency desktop user experience without requiring backend infrastructure. By eliminating network round-trips and hosting dependencies, the system provides an efficient, privacy-focused task management solution tailored for agile software development workflows.")
    add_body_paragraph("Future work in Phase-2 will focus on integrating a hybrid cloud synchronization backend using Node.js and MongoDB, incorporating real-time multi-user collaboration via WebSockets, and providing automated sprint velocity charts and export options for Jira and GitHub interoperability.")

    # -------------------------------------------------------------
    # REFERENCES
    # -------------------------------------------------------------
    add_chapter_title("REFERENCES")
    refs = [
        "[1] React Documentation Team, \"React – A JavaScript library for building user interfaces,\" Meta Open Source, 2026. [Online]. Available: https://react.dev/",
        "[2] MDN Web Docs, \"Web Storage API: Window.localStorage,\" Mozilla Developer Network, 2025. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
        "[3] MDN Web Docs, \"HTML Drag and Drop API,\" Mozilla Developer Network, 2025. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API",
        "[4] Tailwind Labs, \"Tailwind CSS Documentation and Design Engine,\" Tailwind Labs Inc., 2026. [Online]. Available: https://tailwindcss.com/",
        "[5] K. Beck et al., \"The Agile Manifesto,\" Agile Alliance, 2001. [Online]. Available: https://agilemanifesto.org/"
    ]
    for r in refs:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run(r)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(11)

    output_path = "g:/project/task_managment/Major_Project_Phase_1_Report.docx"
    doc.save(output_path)
    print(f"Successfully generated: {output_path}")

if __name__ == "__main__":
    create_report()
