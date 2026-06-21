/**
 * Backup bot semantic response system.
 * Provides local AI-like responses when the backend is unavailable.
 */

export interface BackupBotResponse {
  keywords: string[];
  response: string;
}

export const backupBotResponses: BackupBotResponse[] = [
  {
    keywords: ['who', 'jomar', 'about', 'profile', 'background', 'intro', 'name', 'bio', 'personal'],
    response:
      "Jomar is a **Software Engineer** and systems builder based in Christchurch, New Zealand. He has commercial and academic experience developing robust platforms using **C#, .NET**, and **relational SQL**. He focuses on building event-driven systems, optimizing database queries, and setting up automated CI/CD pipelines to bridge software design with operational efficiency.",
  },
  {
    keywords: ['skills', 'tech', 'stack', 'languages', 'frameworks', 'libraries', 'database', 'tools', 'frontend', 'backend', 'databases'],
    response:
      "Jomar's tech stack focuses on backend development, databases, and DevOps:\n\n• **Core Languages & Frameworks**: C# / .NET 8, ASP.NET Core, Python, TypeScript, React.\n• **Databases & Vector Stores**: PostgreSQL, SQL Server, Entity Framework Core, LINQ.\n• **Cloud & DevOps**: Azure, Docker, CI/CD pipelines (Azure DevOps), Railway.\n• **Specialties**: Event-Driven Architecture, Query Optimization, Data Modeling, Technical Documentation, Cisco Networking.",
  },
  {
    keywords: ['projects', 'portfolio', 'apps', 'websites', 'work', 'tms', 'agent', 'automation', 'cisco', 'restock'],
    response:
      "Here are some of Jomar's featured projects:\n\n• **Retail Restock Agent**: An event-driven architecture (EDA) to process real-time inventory updates by integrating SMS webhooks with a centralized, stateless cloud backend (C# / .NET, SMS webhooks).\n• **Python Automation**: Automated social media engagement tasks (TikTok streak automation) to maintain 100% streak, decreasing manual tasks by 60% (Python).\n• **Client Portfolio & User Manual**: Designed and developed a client portfolio including a customized User Manual (Poet Travelling) that yielded an 80% use rate and reduced inquiries by 20%.\n• **Enterprise Network Security & Design**: Simulated a secure corporate environment in Cisco Packet Tracer, implementing VLANs, IPSec tunnels, and IP filtering to secure traffic and optimize routing.",
  },
  {
    keywords: ['experience', 'job', 'work', 'history', 'career', 'employment', 'sit', 'support', 'engineer', 'resume'],
    response:
      "Jomar's career history includes technical support engineering:\n\n• **Support Engineer at Southern Institute of Technology (2023 – Present)**: Resolved 90% of student and staff hardware/software issues, managed database queries of 5,000+ materials, and supported campus-wide users with network access and hardware setups.\n\nYou can download his full resume here: [Download Resume](/resume.pdf)",
  },
  {
    keywords: ['ai', 'chatbot', 'openai', 'native', 'prompt', 'rag', 'llm', 'copilot'],
    response:
      "Jomar takes a **systems-first approach** to development. He focuses on building event-driven architectures, optimizing SQL database schemas, and automating manual tasks (like administrative work using Python). He also works with RAG chatbots and vector databases (like pgvector) to build AI-powered solutions.",
  },
  {
    keywords: ['contact', 'hire', 'email', 'connect', 'linkedin', 'github', 'reach', 'social'],
    response:
      "You can reach Jomar and view his profiles here:\n\n• **Email**: [hello@jncrd.dev](mailto:hello@jncrd.dev)\n• **GitHub**: [github.com/Jomar77](https://github.com/Jomar77)\n• **LinkedIn**: [linkedin.com/in/jomnacorda](https://www.linkedin.com/in/jomnacorda/)",
  },
];

export function getSemanticBackupResponse(question: string): string {
  const query = question.toLowerCase().trim();

  let bestMatch: BackupBotResponse | null = null;
  let maxScore = 0;

  for (const item of backupBotResponses) {
    let score = 0;
    for (const keyword of item.keywords) {
      if (query.includes(keyword)) {
        score += 1;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = item;
    }
  }

  if (maxScore > 0 && bestMatch) {
    return bestMatch.response;
  }

  return "I'm Jomar's assistant (running on local backup bot). Ask me about Jomar's **skills**, **featured projects**, **experience**, **AI-native approach**, or how to **contact** him!";
}
