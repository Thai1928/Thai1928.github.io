---
permalink: /
title: ""
excerpt: "Academic profile of Hoang Quoc Thai — Computational Mechanics, Nonlinear Mechanics, Fracture Mechanics, Numerical Methods, and AI at HCMUT – VNU-HCM."
author_profile: true
---

# About Me

I am **Hoang Quoc Thai** (*Hoàng Quốc Thái*), a final-year Master's student and researcher in the **Department of Engineering Mechanics**, **Faculty of Applied Science**, at **Ho Chi Minh City University of Technology (HCMUT) – Vietnam National University Ho Chi Minh City (VNU-HCM)**.

My research interests encompass computational mechanics, nonlinear fracture mechanics, numerical methods, and structural engineering. I am particularly interested in developing advanced computational methods, including meshfree methods, finite element methods (FEM), and physics-informed machine learning approaches, to solve challenging problems in solid mechanics, fracture mechanics, thermoelasticity, and heat transfer.

I am currently seeking **fully funded Ph.D. opportunities** in computational mechanics, computational engineering, and related disciplines in Japan, South Korea, China, Taiwan, Australia, the United States, Europe, and other countries worldwide.

I am eager to collaborate with researchers and join a research group where I can contribute to the development of innovative computational methodologies, advance my research expertise, and address challenging problems in engineering and applied sciences.

I warmly welcome potential research collaborations, academic discussions, and Ph.D. opportunities.

<div class="profile-meta-grid" data-pdf-block="meta-grid">
  <div class="profile-meta-item">
    <span class="profile-meta-label">Full Name</span>
    <span class="profile-meta-value">Hoang Quoc Thai (Hoàng Quốc Thái)</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Position</span>
    <span class="profile-meta-value">Master Student (Học viên cao học)<br>Researcher (Nghiên cứu viên)<br>Lecturer (Giảng viên)</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Degree</span>
    <span class="profile-meta-value">&ndash; Bachelor of Engineering in Engineering Mechanics (2026)<br>&ndash; Master in Engineering Mechanics (Expected 2027)<br>&ndash; Bachelor of Engineering in Computer Sciences (Expected 2028)<br>&ndash; Master in Computer Sciences (Expected 2028)</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Affiliation</span>
    <span class="profile-meta-value">201-B4, Faculty of Applied Science (FAS), HCMUT – VNU-HCM</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Academic Field</span>
    <span class="profile-meta-value">Engineering Mechanics (Cơ Kỹ Thuật)<br>Computer Sciences (Khoa học máy tính)<br>Artificial Intelligence (Trí tuệ nhân tạo)</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Research Focus</span>
    <span class="profile-meta-value">Computational Mechanics, AI, &amp; Numerical Methods (Cơ học tính toán, Trí tuệ nhân tạo, Phương pháp số)</span>
  </div>
</div>

# Education

<div class="cv-entry" data-pdf-block="entry">
  <div class="cv-entry__header">
    <div class="cv-entry__title">Master in Computer Sciences</div>
    <span class="cv-entry__date">Expected 2028</span>
  </div>
  <div class="cv-entry__subtitle">Ho Chi Minh City University of Technology (HCMUT) – Vietnam National University Ho Chi Minh City (VNU-HCM)</div>
</div>

<div class="cv-entry" data-pdf-block="entry">
  <div class="cv-entry__header">
    <div class="cv-entry__title">Bachelor of Engineering in Computer Sciences</div>
    <span class="cv-entry__date">Sep 2026 – Expected 2028</span>
  </div>
  <div class="cv-entry__subtitle">Ho Chi Minh City University of Technology (HCMUT) – Vietnam National University Ho Chi Minh City (VNU-HCM)</div>
</div>

<div class="cv-entry" data-pdf-block="entry">
  <div class="cv-entry__header">
    <div class="cv-entry__title">Master in Engineering Mechanics</div>
    <span class="cv-entry__date">Sep 2026 – Expected 2027</span>
  </div>
  <div class="cv-entry__subtitle">Ho Chi Minh City University of Technology (HCMUT) – Vietnam National University Ho Chi Minh City (VNU-HCM)</div>
  <div class="cv-entry__meta">
    <span><strong>Department:</strong> Department of Engineering Mechanics, Faculty of Applied Science</span>
  </div>
</div>

<div class="cv-entry" data-pdf-block="entry">
  <div class="cv-entry__header">
    <div class="cv-entry__title">Bachelor of Engineering in Engineering Mechanics</div>
    <span class="cv-entry__date">Sep 2021 – Jun 2026</span>
  </div>
  <div class="cv-entry__subtitle">Ho Chi Minh City University of Technology (HCMUT) – Vietnam National University Ho Chi Minh City (VNU-HCM)</div>
  <div class="cv-entry__meta">
    <span><strong>Faculty:</strong> Faculty of Applied Science</span>
    <span><strong>Department:</strong> Department of Engineering Mechanics</span>
    <span><strong>Degree Year:</strong> 2026</span>
  </div>
  <p class="cv-entry__desc"><strong>Undergraduate Thesis:</strong> <em>A Meshfree Approach Using Tchebychev–Radial Point Interpolation for Thermoelastic Analysis of Sandwich FGM in Two and Three-Dimensional</em></p>
</div>

# Research Interests

<div class="skill-tags" data-pdf-block="tags">
  <span class="skill-tag">Computational Solid Mechanics</span>
  <span class="skill-tag">Nonlinear Mechanics</span>
  <span class="skill-tag">Fracture Mechanics</span>
  <span class="skill-tag">Numerical Methods</span>
  <span class="skill-tag">Meshfree Methods (TRPIM / IMLS)</span>
  <span class="skill-tag">Finite Element Method (FEM)</span>
  <span class="skill-tag">Physics-Informed Neural Networks (PINNs / DEM)</span>
  <span class="skill-tag">Hyperelasticity &amp; Large Deformation</span>
  <span class="skill-tag">Computational Fluid Dynamics (CFD)</span>
  <span class="skill-tag">Computer Science &amp; Engineering Automation</span>
</div>

# Research Projects

## Funded &amp; Institutional Research Projects

{% for proj in site.data.projects.funded %}
<div class="cv-entry" data-pdf-block="entry">
<div class="cv-entry__header">
<div class="cv-entry__title">{{ proj.title }}</div>
<span class="cv-entry__date">{{ proj.time }}</span>
</div>
{% if proj.vn_title %}<div class="cv-entry__vn-title">Vietnamese title: {{ proj.vn_title }}</div>{% endif %}
<div class="cv-entry__badges">
<span class="cv-badge{% if proj.role_style == 'accent' %} cv-badge--accent{% else %} cv-badge--primary{% endif %}">Role: {{ proj.role }}</span>
<span class="cv-badge">Code: {{ proj.code }}</span>
<span class="cv-badge">{{ proj.institution }}</span>
</div>
</div>
{% endfor %}

## Independent Research &amp; Open-Source Projects

{% for proj in site.data.projects.independent %}
{% include paper-card.html item=proj %}
{% endfor %}

# Engineering Projects

Structural analysis, computational modelling, and engineering design automation.

# Publications

<p class="orcid-sync-bar">
  <i class="ai ai-orcid" aria-hidden="true"></i>
  Full verified publication record synced with
  <a href="https://orcid.org/0009-0002-2921-5251" target="_blank" rel="noopener noreferrer"><strong>ORCID: 0009-0002-2921-5251</strong></a><span class="no-pdf"> &middot; Click any paper title or figure to open the article (DOI / ResearchGate).</span>
</p>

## Journal Articles &amp; Indexed Proceedings

{% for pub in site.data.publications.journals %}
{% include paper-card.html item=pub %}
{% endfor %}

## National Conference Proceedings

{% for pub in site.data.publications.conferences %}
{% include paper-card.html item=pub %}
{% endfor %}

# Honors &amp; Awards
{: #awards}

<div class="cv-entry" data-pdf-block="entry">
  <div class="cv-entry__header">
    <div class="cv-entry__title">Certification for Achieving the Top 40 University Category — Bach Khoa Innovation 2025</div>
    <span class="cv-entry__date">2025</span>
  </div>
  <div class="cv-entry__subtitle">Ho Chi Minh City University of Technology (HCMUT) – VNU-HCM</div>
  <p class="cv-entry__desc">Advanced to the Semi-final round with the project <em>&ldquo;MEMORY: A mobile application to support memory improvement for Alzheimer&rsquo;s Patients&rdquo;</em> at Bach Khoa Innovation 2025.</p>
</div>

# Technical Skills &amp; Languages
{: #skills-and-languages}

## Technical Skills

<div class="skill-tags" data-pdf-block="tags">
  <span class="skill-tag skill-tag--tech">Python</span>
  <span class="skill-tag skill-tag--tech">MATLAB</span>
  <span class="skill-tag skill-tag--tech">Finite Element Analysis (FEA)</span>
  <span class="skill-tag skill-tag--tech">Strand7</span>
  <span class="skill-tag skill-tag--tech">AutoCAD</span>
</div>

## Language Proficiency

<div class="table-responsive">
  <table class="cv-table">
    <thead>
      <tr>
        <th>Language</th>
        <th>Listening</th>
        <th>Speaking</th>
        <th>Writing</th>
        <th>Technical Reading</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>English</strong></td>
        <td>Good</td>
        <td>Good</td>
        <td>Good</td>
        <td><strong>Excellent</strong></td>
      </tr>
      <tr>
        <td><strong>Japanese</strong></td>
        <td>Intermediate</td>
        <td>Intermediate</td>
        <td>Intermediate</td>
        <td>Good</td>
      </tr>
    </tbody>
  </table>
</div>

# Contact &amp; Affiliation
{: #contact}

<div class="profile-meta-grid profile-meta-grid--contact" data-pdf-block="meta-grid">
  <div class="profile-meta-item profile-meta-item--wide">
    <span class="profile-meta-label">Institution Address</span>
    <span class="profile-meta-value">201-B4, Department of Engineering Mechanics, Faculty of Applied Science (FAS), Ho Chi Minh City University of Technology (HCMUT) – VNU-HCM, 268 Ly Thuong Kiet St., Ward 14, Dien Hong, Ho Chi Minh City, Vietnam</span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Academic Email</span>
    <span class="profile-meta-value"><a href="mailto:thai.hoangmasterckt@hcmut.edu.vn">thai.hoangmasterckt@hcmut.edu.vn</a></span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Personal Email</span>
    <span class="profile-meta-value"><a href="mailto:thaihoang1928@gmail.com">thaihoang1928@gmail.com</a></span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">GitHub</span>
    <span class="profile-meta-value"><a href="https://github.com/Thai1928" target="_blank" rel="noopener noreferrer">github.com/Thai1928</a></span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">ORCID</span>
    <span class="profile-meta-value"><a href="https://orcid.org/0009-0002-2921-5251" target="_blank" rel="noopener noreferrer">0009-0002-2921-5251</a></span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">Google Scholar</span>
    <span class="profile-meta-value"><a href="https://scholar.google.com/citations?user=Um6tPOYAAAAJ&amp;hl=vi&amp;authuser=2" target="_blank" rel="noopener noreferrer">Google Scholar Profile</a></span>
  </div>
  <div class="profile-meta-item">
    <span class="profile-meta-label">ResearchGate</span>
    <span class="profile-meta-value"><a href="https://www.researchgate.net/profile/Thai-Quoc-Hoang?ev=hdr_xprf" target="_blank" rel="noopener noreferrer">ResearchGate Profile</a></span>
  </div>
</div>

<section id="download-profile" class="profile-download-card no-pdf" data-pdf-ignore aria-labelledby="download-profile-heading">
  <div class="profile-download-card__body">
    <div class="profile-download-card__text">
      <h2 id="download-profile-heading" class="profile-download-card__title">Download Full Academic Profile</h2>
      <p class="profile-download-card__desc">Automatically compiles all up-to-date information on this website — including biography, education, research projects, publications, awards, skills, and contact details — into a formatted A4 PDF document.</p>
    </div>
    <div class="profile-download-card__actions">
      <button type="button" id="btn-download-profile-pdf" class="profile-download-btn profile-download-btn--primary">
        <i class="fas fa-file-pdf" aria-hidden="true"></i>
        <span>Download Profile (PDF)</span>
      </button>
      <button type="button" id="btn-print-profile" class="profile-download-btn profile-download-btn--secondary">
        <i class="fas fa-print" aria-hidden="true"></i>
        <span>Print / Save via Browser</span>
      </button>
    </div>
  </div>
  <p id="pdf-export-status" class="profile-download-card__status" role="status" aria-live="polite"></p>
</section>
