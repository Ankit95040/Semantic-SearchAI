import { NextRequest, NextResponse } from 'next/server'
import { Pinecone } from '@pinecone-database/pinecone'
import {
  queryPineconeVectorStoreAndQueryLLM,
} from '../../../utils'
import { indexName } from '../../../config'

export async function POST(req: NextRequest) {
  // Parse the incoming JSON request
  const body = await req.json()
  const question = body.question

  // Initialize Pinecone client
  const client = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY || '',
    //projectId: process.env.PINECONE_PROJECT_ID || ''
  })

  // Query Pinecone and OpenAI
  const responseText = await queryPineconeVectorStoreAndQueryLLM(client, indexName, question)

  // Send back the response as JSON
  return NextResponse.json({
    data: responseText
  })
}
