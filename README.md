# Faculty Academic Resource Portal

A static, self-contained website where a faculty member shares learning materials organised by **academic year > branch > semester > subject > module > material**, together with a professional profile.

> **All content is DEMONSTRATION data.** "Dr. Arun Kumar", the eight subjects, their modules and every learning file are samples. They are not verified information about any real VJCET employee, not official VJCET subjects and not university-approved syllabi. The portal is an individual faculty resource site, **not** the official website of Viswajyothi College of Engineering and Technology. The photo and logo are neutral placeholders.

## 1. Technology stack
HTML5, CSS3, vanilla JavaScript (Fetch API) and local JSON files. No frameworks, npm packages, build tools, databases, external APIs or authentication.

## 2. Directory structure
```
faculty-curriculum-management/
  index.html  subjects.html  subject.html  archive.html  profile.html
  css/style.css
  js/config.js        <- faculty, college, theme and current year
  js/app.js           <- application logic (no academic data inside)
  assets/faculty-photo.jpg  assets/college-logo.png   <- replaceable placeholders
  materials/
    academic-index.json   <- list of all subjects
    2026-2027/CSE/S5/database-management-systems/
        subject.json  materials.json
        syllabus/  modules/module-1 .. module-5/  assignments/
        lab-materials/  sample-programs/  question-papers/
        references/  additional-resources/
    ... (other years, branches, semesters, subjects)
```

## 3. Running it (VS Code Live Server)
The site **must be served over HTTP**. Opening `index.html` by double-click (`file://`) will not work, because browsers block Fetch requests to local JSON files.

1. Install VS Code and the **Live Server** extension.
2. Open the `faculty-curriculum-management` folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

Alternative with Python installed: run `python -m http.server 8000` in the project folder and open `http://localhost:8000`.

## 4. Customising the faculty details
Edit `js/config.js`: college name, website, logo path, faculty name, designation, department, qualifications, experience, biography, expertise, research interests, publications, achievements, email, phone, LinkedIn and Google Scholar links, website title, welcome message, theme colours and the **current academic year**. Any optional field you leave empty (`""` or `[]`) is hidden on the profile page.

### Replace the profile photo
Save your photograph as `assets/faculty-photo.jpg` (square, about 600 x 600 px), or change `faculty.photo` in `config.js`.

### Replace the college logo
Save the authentic logo (use only files you are permitted to use) as `assets/college-logo.png`, or change `college.logo`.

## 5. Adding academic content
Nothing in `app.js` needs to change. The website reads everything from JSON.

### Add an academic year
Create a folder `materials/2027-2028/` and add subjects for it (section 5.4). Years appear in the filters automatically. When the year changes, update `currentAcademicYear` in `config.js`; older years move into the archive automatically.

### Add a branch or semester
Create folders `materials/2027-2028/EEE/S4/` and add a subject inside. The branch and semester filters are generated from `academic-index.json`.

### Add a subject (4 steps)
1. Create the folder, for example `materials/2026-2027/CSE/S5/computer-graphics/` with the sub-folders `syllabus`, `modules` (with `module-1`, `module-2`, ...), `assignments`, `lab-materials`, `sample-programs`, `question-papers`, `references`, `additional-resources`.
2. Create `subject.json` in it (below).
3. Create `materials.json` in it (below).
4. Add one entry to `materials/academic-index.json`:
```json
{
  "id": "2026-2027-cse-s5-graphics",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S5",
  "subjectName": "Computer Graphics",
  "subjectCode": "CS505",
  "folder": "2026-2027/CSE/S5/computer-graphics"
}
```
The `id` may contain only lowercase letters, numbers and hyphens and must be unique. `folder` is relative to `materials/` and must not contain `..`.

### Create subject.json (and modules)
```json
{
  "id": "2026-2027-cse-s5-graphics",
  "subjectName": "Computer Graphics",
  "subjectCode": "CS505",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S5",
  "scheme": "2024 Scheme",
  "description": "Short description of the subject.",
  "modules": [
    { "id": "module-1", "number": 1, "title": "Introduction", "description": "Optional text", "topics": ["Display devices", "Raster scan"] },
    { "id": "module-2", "number": 2, "title": "Transformations" }
  ]
}
```
Subjects may have any number of modules. Module `id` values are what materials refer to. Remove `"demo": true` from your real subjects so the "Demonstration" badge disappears (the badge is shown unless `"demo": false` is set).

### Add learning materials and update materials.json
1. Copy the file into the matching folder, for example `materials/.../computer-graphics/modules/module-1/intro.pdf`.
2. Add an entry to that subject's `materials.json`:
```json
{
  "id": "intro-pdf",
  "title": "Introduction to Computer Graphics",
  "category": "lecture-notes",
  "moduleId": "module-1",
  "fileType": "pdf",
  "path": "modules/module-1/intro.pdf",
  "description": "Lecture slides for Module 1."
}
```
- `path` is relative to the subject folder.
- `moduleId` is optional; use `null` for subject-wide material.
- Categories: `lecture-notes`, `presentations`, `assignments`, `lab-manuals`, `sample-programs`, `internal-exams`, `university-papers`, `references`, `additional-resources`, plus `syllabus` (shown in the Syllabus section).

**Previews** work for PDF, images (JPG, PNG, WebP), TXT, Markdown, CSV and source code (Python, C, C++, Java, JavaScript, SQL). DOC/DOCX, PPT/PPTX, XLS/XLSX and ZIP files offer Open and Download only. Code is shown as plain text and is never executed.

### Remove a resource
Delete its entry from `materials.json`, then delete the file. (Deleting only the file leaves a listing that shows "File not found".)

### Rename a resource file
Rename the file, then update its `path` in `materials.json`. Spaces and special characters in names are handled safely, but simple lowercase names with hyphens are easiest.

## 6. Security notes
- Subject IDs from the URL are validated (lowercase letters, numbers, hyphens only) and must exist in the index.
- Every `folder` and `path` value must be relative; entries containing `..`, `.`, backslashes, absolute paths or URL schemes are ignored.
- All dynamic content is rendered with `textContent` or DOM nodes. The Markdown viewer builds DOM nodes and never inserts raw HTML.
- Do not publish student personal data, restricted examination material or answer keys.

## 7. Troubleshooting
| Problem | Fix |
|---|---|
| "Academic data could not be loaded" | Serve the site over HTTP (section 3). Check `academic-index.json` is valid JSON (no trailing commas). |
| A subject is missing from the catalog | Check its entry in `academic-index.json` has all required fields and a valid `folder`. |
| "Subject data is missing" | The `folder` path is wrong or `subject.json` is missing. |
| "File not found" in preview | The `path` in `materials.json` does not match the real file name (check case and spelling). |
| Subject not listed in the Archive | The Archive shows only years earlier than `currentAcademicYear` in `config.js`. |
| Old data after editing | Hard-refresh the browser (Ctrl+F5). |

## 8. Deploying as a static website
Upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, or your college web space). No build step or server code is required. Keep the folder structure unchanged and make sure `index.html` is at the site root (or keep all files in one sub-folder).
