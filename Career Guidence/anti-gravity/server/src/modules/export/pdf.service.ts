import puppeteer from 'puppeteer';
import { prisma } from '../../config/database';
import { AppError } from '../../middleware/error.middleware';

export async function generatePdf(userId: string): Promise<Buffer> {
  const [user, profile, careerResult, roadmap, courseProgress, stories] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } }),
    prisma.profile.findUnique({ where: { userId } }),
    prisma.careerResult.findFirst({ where: { userId }, orderBy: { generatedAt: 'desc' } }),
    prisma.roadmap.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.courseProgress.findMany({ where: { userId }, include: { course: true }, take: 6 }),
    prisma.peerStory.findMany({ take: 2 }),
  ]);

  if (!user) throw new AppError('User not found', 404);

  const suggestions = (careerResult?.suggestions as Array<Record<string, unknown>>) ?? [];
  const top3 = suggestions.slice(0, 3);
  const weeks = (roadmap?.plan90Days as Array<Record<string, unknown>>) ?? [];

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a2e; }
    .page { width:210mm; min-height:297mm; padding:20mm; page-break-after:always; }
    .cover { background: linear-gradient(135deg,#6366f1,#14b8a6); color:white; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; }
    .cover h1 { font-size:48px; font-weight:900; letter-spacing:4px; margin-bottom:8px; }
    .cover .tagline { font-size:18px; opacity:0.9; margin-bottom:40px; }
    .cover .student-name { font-size:32px; font-weight:700; margin-bottom:8px; }
    .cover .date { font-size:14px; opacity:0.7; }
    h2 { font-size:24px; font-weight:700; color:#6366f1; border-bottom:2px solid #6366f1; padding-bottom:8px; margin-bottom:20px; }
    h3 { font-size:18px; font-weight:600; color:#1a1a2e; margin-bottom:12px; }
    .section { margin-bottom:28px; }
    .tags { display:flex; flex-wrap:wrap; gap:8px; }
    .tag { background:#f0f0ff; color:#6366f1; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:600; }
    .tag.teal { background:#e0fdf9; color:#14b8a6; }
    .career-card { border:1px solid #e5e7eb; border-radius:12px; padding:16px; margin-bottom:16px; }
    .score-badge { background:#6366f1; color:white; padding:4px 16px; border-radius:20px; font-weight:700; font-size:14px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th { background:#6366f1; color:white; padding:8px 12px; text-align:left; }
    td { padding:8px 12px; border-bottom:1px solid #f0f0f0; }
    tr:nth-child(even) td { background:#fafafa; }
    .week-row td:first-child { font-weight:700; color:#6366f1; }
    .story-card { border-left:4px solid #14b8a6; padding:12px 16px; margin-bottom:16px; background:#f0fdf9; border-radius:0 8px 8px 0; }
    .maturity { font-size:48px; font-weight:900; color:#6366f1; }
    .bar-bg { background:#f0f0f0; border-radius:4px; height:12px; margin-top:4px; }
    .bar-fill { background:linear-gradient(90deg,#6366f1,#14b8a6); height:12px; border-radius:4px; }
    .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
    .footer { text-align:center; font-size:11px; color:#999; margin-top:40px; }
  </style>
</head>
<body>
<!-- PAGE 1: Cover -->
<div class="page cover">
  <div>
    <h1>CareerAssist</h1>
    <p class="tagline">Your career, your path.</p>
    <div style="width:60px;height:2px;background:rgba(255,255,255,0.5);margin:20px auto;"></div>
    <p class="student-name">${user.name}</p>
    <p style="opacity:0.8;margin-bottom:4px;">${user.email}</p>
    <p class="date">Generated on ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
    <div style="margin-top:60px;font-size:13px;opacity:0.7;">PERSONALIZED CAREER GUIDANCE REPORT</div>
  </div>
</div>

<!-- PAGE 2: Profile Summary -->
<div class="page">
  <h2>Profile Summary</h2>
  <div class="section">
    <h3>Interests & Hobbies</h3>
    <div class="tags">
      ${(profile?.interests ?? []).map((i: string) => `<span class="tag">${i}</span>`).join('')}
      ${(profile?.hobbies ?? []).map((h: string) => `<span class="tag teal">${h}</span>`).join('')}
    </div>
  </div>
  <div class="section">
    <h3>Career Maturity Score</h3>
    <div class="maturity">${profile?.careerMaturity ?? '--'}<span style="font-size:24px;color:#999">/100</span></div>
  </div>
  <div class="section">
    <h3>Personality Traits</h3>
    ${Object.entries((profile?.quizScores as Record<string, number>) ?? {}).map(([trait, score]) => `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;"><span style="text-transform:capitalize;">${trait}</span><span>${score}/100</span></div>
        <div class="bar-bg"><div class="bar-fill" style="width:${score}%;"></div></div>
      </div>`).join('')}
  </div>
  <div class="section">
    <h3>Strengths</h3>
    <div class="tags">${(profile?.strengths ?? []).map((s: string) => `<span class="tag">${s}</span>`).join('')}</div>
  </div>
  <div class="footer">CareerAssist Career Report — Page 2</div>
</div>

<!-- PAGE 3: Top Career Suggestions -->
<div class="page">
  <h2>Top Career Suggestions</h2>
  ${top3.map((c, idx) => `
  <div class="career-card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3 style="margin:0;">${idx + 1}. ${c.career}</h3>
      <span class="score-badge">${c.compatibilityScore}% Match</span>
    </div>
    <p style="font-size:13px;color:#666;margin-bottom:10px;">${c.description}</p>
    <div class="grid-2">
      <div><strong>Education:</strong><p style="font-size:12px;color:#666;margin-top:4px;">${c.educationPath}</p></div>
      <div><strong>Salary:</strong><p style="font-size:12px;color:#14b8a6;margin-top:4px;">${c.averageSalary}</p></div>
    </div>
    <div style="margin-top:10px;"><strong>Key Skills:</strong>
      <div class="tags" style="margin-top:6px;">${(c.keySkillsRequired as string[]).map((s: string) => `<span class="tag">${s}</span>`).join('')}</div>
    </div>
  </div>`).join('')}
  <div class="footer">CareerAssist Career Report — Page 3</div>
</div>

<!-- PAGE 4: 90-Day Roadmap -->
<div class="page">
  <h2>90-Day Learning Roadmap</h2>
  <p style="margin-bottom:16px;color:#666;">Career Goal: <strong>${roadmap?.careerGoal ?? 'Not set'}</strong></p>
  <table>
    <thead><tr><th>Week</th><th>Theme</th><th>Goals</th><th>Milestone</th></tr></thead>
    <tbody>
      ${weeks.slice(0, 14).map((w) => `
      <tr class="week-row">
        <td>Week ${w.weekNumber}</td>
        <td>${w.theme}</td>
        <td style="font-size:11px;">${(w.goals as string[]).join(', ')}</td>
        <td style="font-size:11px;">${w.milestoneCheck}</td>
      </tr>`).join('')}
    </tbody>
  </table>
  <div class="footer">CareerAssist Career Report — Page 4</div>
</div>

<!-- PAGE 5: Courses -->
<div class="page">
  <h2>Recommended Courses</h2>
  <table>
    <thead><tr><th>Course</th><th>Provider</th><th>Level</th><th>Duration</th><th>Rating</th></tr></thead>
    <tbody>
      ${courseProgress.slice(0, 6).map((cp) => `
      <tr>
        <td>${cp.course.title}</td>
        <td>${cp.course.provider}</td>
        <td>${cp.course.level}</td>
        <td>${cp.course.duration}</td>
        <td>⭐ ${cp.course.rating.toFixed(1)}</td>
      </tr>`).join('')}
    </tbody>
  </table>

  <h2 style="margin-top:32px;">People Like You</h2>
  ${stories.map((s) => `
  <div class="story-card">
    <strong>${s.name}</strong> — ${s.career}
    <p style="font-size:12px;color:#555;margin-top:4px;">${s.background}</p>
    <p style="font-size:13px;margin-top:6px;">${s.story}</p>
  </div>`).join('')}
  <div class="footer">CareerAssist Career Report — Page 5</div>
</div>
</body>
</html>`;

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
