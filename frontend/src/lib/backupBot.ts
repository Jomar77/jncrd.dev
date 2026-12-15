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
      "Jomar is a **software engineer** in Christchurch, New Zealand. He has commercial and academic experience building platforms in **C#**, **.NET** and **SQL**. He builds event-driven systems, tunes slow database queries and sets up CI/CD pipelines.",
  },
  {
    keywords: ['skills', 'tech', 'stack', 'languages', 'frameworks', 'libraries', 'database', 'tools', 'frontend', 'backend', 'databases'],
    response:
      "Jomar works mostly on backends, databases and DevOps:\n\n• **Languages and frameworks**: C# and .NET 8, ASP.NET Core, Python, TypeScript, React.\n• **Databases**: PostgreSQL, SQL Server, Entity Framework Core, LINQ.\n• **Cloud and DevOps**: Azure, Azure DevOps pipelines, Docker, Railway.\n• **Specialties**: event-driven architecture, query optimization, data modeling, technical documentation, Cisco networking.",
  },
  {
    keywords: ['projects', 'portfolio', 'apps', 'websites', 'work', 'tms', 'agent', 'automation', 'cisco', 'restock'],
    response:
      "Here are some of Jomar's projects:\n\n• **Retail Restock Agent**: an event-driven system in C# and .NET for real-time inventory updates. SMS webhooks send each update to one stateless cloud backend.\n• **Python automation**: Python scripts that keep TikTok streaks going. Streaks held at 100%, and manual work fell 60%.\n• **Client portfolio and user manual**: a portfolio site and user manual for Poet Travelling. The manual reached an 80% use rate, and inquiries fell 20%.\n• **Enterprise network security and design**: a simulated corporate network in Cisco Packet Tracer with VLANs, IPSec tunnels and IP filtering.",
  },
  {
    keywords: ['experience', 'job', 'work', 'history', 'career', 'employment', 'sit', 'support', 'engineer', 'resume'],
    response:
      "Jomar has worked in technical support engineering:\n\n• **Support Engineer, Southern Institute of Technology, 2023 to present**: resolved 90% of the hardware and software issues raised by students and staff, managed database queries for 5,000+ materials, and set up network access and hardware for users across the campus.\n\nHis full resume is here: [Download resume](/resume.pdf)",
  },
  {
    keywords: ['ai', 'chatbot', 'openai', 'native', 'prompt', 'rag', 'llm', 'copilot'],
    response:
      "Jomar plans the whole system before he writes the parts. He builds event-driven systems, designs SQL schemas and automates admin work with Python. He also builds RAG chatbots on pgvector, including the assistant on this site.",
  },
  {
    keywords: ['contact', 'hire', 'email', 'connect', 'linkedin', 'github', 'reach', 'social'],
    response:
      "You can reach Jomar here:\n\n• **Email**: [hello@jncrd.dev](mailto:hello@jncrd.dev)\n• **GitHub**: [github.com/Jomar77](https://github.com/Jomar77)\n• **LinkedIn**: [linkedin.com/in/jomnacorda](https://www.linkedin.com/in/jomnacorda/)",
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

  return "I'm Jomar's backup assistant, and I run in your browser. Ask about Jomar's **skills**, **projects**, **experience**, **AI work** or how to **contact** him.";
}
