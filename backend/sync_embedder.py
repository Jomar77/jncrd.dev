import json
from typing import List, Optional
from pydantic import BaseModel
from sqlalchemy import create_engine, text
from .rag_engine import vectorstore, DATABASE_URL, COLLECTION_NAME

class ProfileDto(BaseModel):
    name: str
    jobTitle: str
    summary: str
    avoidIndustries: List[str]
    workType: str

class WorkHistoryDto(BaseModel):
    company: str
    title: str
    summary: str
    startDate: str
    endDate: Optional[str] = None

class AchievementDto(BaseModel):
    title: str
    body: str
    tags: List[str]
    skills: List[str]

class TechDepthDto(BaseModel):
    technology: str
    detail: str

class SoftSkillDto(BaseModel):
    name: str
    evidence: str

class InterviewStoryDto(BaseModel):
    situation: str
    task: str
    action: str
    result: str
    tags: List[str]

class SkillProfileDto(BaseModel):
    name: str
    skills: List[str]
    yearsExperience: int

class ResumeSyncDto(BaseModel):
    profile: ProfileDto
    workHistory: List[WorkHistoryDto]
    achievements: List[AchievementDto]
    techDepths: List[TechDepthDto]
    softSkills: List[SoftSkillDto]
    interviewStories: List[InterviewStoryDto]
    skillProfiles: List[SkillProfileDto]

class ResumeSyncPayload(BaseModel):
    version: int
    data: ResumeSyncDto

def clear_collection():
    """Deletes all embeddings for the configured collection to make way for the new sync."""
    engine = create_engine(DATABASE_URL)
    with engine.begin() as conn:
        conn.execute(
            text("""
                DELETE FROM langchain_pg_embedding 
                WHERE collection_id = (SELECT uuid FROM langchain_pg_collection WHERE name = :name)
            """),
            {"name": COLLECTION_NAME}
        )

def process_and_embed_resume(payload: ResumeSyncPayload):
    """Chunks the resume data and embeds it into PGVector."""
    data = payload.data
    
    chunks = []
    
    # 1. Profile Chunk
    profile_text = f"Profile Summary for {data.profile.name}:\nJob Title: {data.profile.jobTitle}\nSummary: {data.profile.summary}\nWork Type: {data.profile.workType}\nAvoids: {', '.join(data.profile.avoidIndustries)}"
    chunks.append(profile_text)
    
    # 2. Work History Chunks
    for wh in data.workHistory:
        end = wh.endDate if wh.endDate else "Present"
        chunk = f"Work History:\nTitle: {wh.title} at {wh.company}\nDates: {wh.startDate} to {end}\nDetails: {wh.summary}"
        chunks.append(chunk)
        
    # 3. Achievements Chunks
    for ach in data.achievements:
        chunk = f"Achievement: {ach.title}\nDetails: {ach.body}\nSkills used: {', '.join(ach.skills)}\nTags: {', '.join(ach.tags)}"
        chunks.append(chunk)
        
    # 4. Tech Depths Chunks
    for td in data.techDepths:
        chunk = f"Technical Skill: {td.technology}\nDetails: {td.detail}"
        chunks.append(chunk)
        
    # 5. Soft Skills Chunks
    for ss in data.softSkills:
        chunk = f"Soft Skill: {ss.name}\nEvidence: {ss.evidence}"
        chunks.append(chunk)
        
    # 6. Interview Stories Chunks
    for story in data.interviewStories:
        chunk = f"Experience/Story:\nSituation: {story.situation}\nTask: {story.task}\nAction: {story.action}\nResult: {story.result}\nTags: {', '.join(story.tags)}"
        chunks.append(chunk)
        
    # 7. Skill Profiles Chunks
    for sp in data.skillProfiles:
        chunk = f"Skill Profile: {sp.name}\nYears Experience: {sp.yearsExperience}\nSkills: {', '.join(sp.skills)}"
        chunks.append(chunk)

    # Clear old data
    clear_collection()
    
    # Insert new data
    if chunks:
        vectorstore.add_texts(texts=chunks)
