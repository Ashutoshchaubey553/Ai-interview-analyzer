const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const apiKey = process.env.GOOGLE_GENAI_API_KEY
const ai = (apiKey && apiKey !== "YOUR_GEMINI_API_KEY") ? new GoogleGenAI({ apiKey }) : null

function isMockMode() {
    return !ai;
}


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    if (isMockMode()) {
        console.log("Running in AI mock mode (no valid GOOGLE_GENAI_API_KEY found)")
        return {
            title: jobDescription ? (jobDescription.substring(0, 30) + "...") : "Software Engineer",
            matchScore: 85,
            technicalQuestions: [
                {
                    question: "What is the difference between Virtual DOM and Real DOM in React?",
                    intention: "Assess core frontend rendering optimizations understanding.",
                    answer: "Virtual DOM is an in-memory representation of the Real DOM. React compares the updated Virtual DOM with a pre-update snapshot (reconciliation) and updates only the dirty elements, minimizing DOM manipulation overhead."
                },
                {
                    question: "Explain the event loop in Node.js.",
                    intention: "Assess async programming concepts and concurrency model.",
                    answer: "The event loop allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded by offloading tasks to the system kernel whenever possible, resolving callbacks in specific phases (timers, pending callbacks, poll, check, close callbacks)."
                }
            ],
            behavioralQuestions: [
                {
                    question: "Describe a scenario where you had to work with tight deadlines.",
                    intention: "Assess adaptability and pressure management.",
                    answer: "Explain a situation using the STAR approach. Focus on task prioritization, clear progress communication, and scope management (MVP first)."
                }
            ],
            skillGaps: [
                { skill: "System Design", severity: "high" },
                { skill: "TypeScript Development", severity: "medium" }
            ],
            preparationPlan: [
                {
                    day: 1,
                    focus: "Fundamentals & Frontend optimization",
                    tasks: ["Practice React concurrent hooks.", "Revise browser rendering pipeline."]
                },
                {
                    day: 2,
                    focus: "Backend Architecture & Mock Practice",
                    tasks: ["Practice designing distributed rate limiters.", "Engage in a mock interview with a peer."]
                }
            ]
        }
    }

    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    })

    return JSON.parse(response.text)
}



async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" })

    const pdfBuffer = await page.pdf({
        format: "A4", margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm"
        }
    })

    await browser.close()

    return pdfBuffer
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    if (isMockMode()) {
        console.log("Running in AI mock mode (no valid GOOGLE_GENAI_API_KEY found)")
        const mockHtml = `
            <html>
            <head>
              <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; color: #333; line-height: 1.5; margin: 0; padding: 25px; }
                h1 { color: #d81b60; margin-bottom: 5px; }
                .title { font-size: 1.2em; font-weight: 600; color: #666; margin-bottom: 20px; }
                .section { margin-top: 20px; }
                .section-title { font-size: 1.1em; font-weight: bold; border-bottom: 2px solid #d81b60; padding-bottom: 5px; margin-bottom: 10px; color: #d81b60; }
                ul { padding-left: 20px; }
              </style>
            </head>
            <body>
              <h1>Tailored Candidate Resume (Mock Mode)</h1>
              <div class="title">Applying for: ${jobDescription ? jobDescription.substring(0, 40) : "Software Engineer"}</div>
              
              <div class="section">
                <div class="section-title">Professional Summary</div>
                <p>${selfDescription || "Experienced software engineer with deep expertise in modern web technologies."}</p>
              </div>

              <div class="section">
                <div class="section-title">Technical Expertise</div>
                <p><strong>Programming:</strong> JavaScript (ES6+), TypeScript, HTML5, CSS3, SQL</p>
                <p><strong>Frameworks & Tools:</strong> React, Express, Node.js, Git, MongoDB</p>
              </div>

              <div class="section">
                <div class="section-title">Raw Resume Source</div>
                <pre style="white-space: pre-wrap; font-size: 0.9em; background: #f8f8f8; padding: 10px; border-radius: 4px;">${resume || "No resume input provided"}</pre>
              </div>
            </body>
            </html>
        `;
        const pdfBuffer = await generatePdfFromHtml(mockHtml)
        return pdfBuffer
    }

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema),
        }
    })


    const jsonContent = JSON.parse(response.text)

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}

module.exports = { generateInterviewReport, generateResumePdf }