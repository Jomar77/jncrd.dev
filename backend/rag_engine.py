from langchain_openai import OpenAIEmbeddings
from langchain_postgres import PGVector
from langchain_postgres.vectorstores import PGVector
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from .config import settings

# We expect the DB URL and Collection Name to be provided by the user
DATABASE_URL = settings.get_vector_db_url
COLLECTION_NAME = settings.vector_collection_name

# Initialize Embeddings
embeddings = OpenAIEmbeddings(model="text-embedding-3-small")

# Connect to the existing PGVector store
vectorstore = PGVector(
    embeddings=embeddings,
    collection_name=COLLECTION_NAME,
    connection=DATABASE_URL,
    use_jsonb=True,
)

# Set up the LLM for generation
llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.2)

# Create the RAG prompt
prompt_template = """You are a helpful AI assistant representing Jomar. 
You answer questions based ONLY on the following context derived from his resume.
If the answer is not in the context, politely say that you do not know or that they should reach out directly. Do not hallucinate or invent information.
Be professional, enthusiastic, and conversational.

CRITICAL INSTRUCTIONS:
- Provide detailed, comprehensive answers.
- Whenever relevant, explicitly name specific projects, roles, and technologies found in the context to support your answer.
- Explain *how* Jomar used his skills in his projects or roles as described in the context, rather than just listing them.
- Aim for comprehensive answers rather than single sentences.

Context:
{context}

Question: {input}
Answer:"""

prompt = PromptTemplate.from_template(prompt_template)
retriever = vectorstore.as_retriever(search_kwargs={"k": 5})

def get_answer(question: str) -> str:
    """Queries the vector DB and returns an answer using RAG."""
    docs = retriever.invoke(question)
    context = "\n\n".join(doc.page_content for doc in docs)
    formatted_prompt = prompt.format(context=context, input=question)
    response = llm.invoke(formatted_prompt)
    return response.content
