import os
from langchain_openai import OpenAIEmbeddings
from langchain_postgres import PGVector
from langchain_postgres.vectorstores import PGVector
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

load_dotenv()

# We expect the DB URL and Collection Name to be provided by the user
DATABASE_URL = os.getenv("VECTOR_DB_URL", os.getenv("DATABASE_URL", "postgresql://user:password@localhost/dbname"))
COLLECTION_NAME = os.getenv("VECTOR_COLLECTION_NAME", "resume_vectors")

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
If the answer is not in the context, politely say that you do not know or that they should reach out directly.
Be professional but conversational.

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
    messages = prompt.format_messages(context=context, input=question)
    response = llm.invoke(messages)
    return response.content
