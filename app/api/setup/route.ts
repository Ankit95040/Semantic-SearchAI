import { NextResponse } from 'next/server'
import { Pinecone } from '@pinecone-database/pinecone'
import { TextLoader } from 'langchain/document_loaders/fs/text'
import { DirectoryLoader } from 'langchain/document_loaders/fs/directory'
import pdfParse from 'pdf-parse'
import fs from 'fs'
import path from 'path'
import { Document } from 'langchain/document'

import {
  createPineconeIndex,
  updatePinecone
} from '../../../utils'

import { indexName } from '../../../config'

const loadPDF = async (filePath: string): Promise<Document[]> => {
  const buffer = fs.readFileSync(filePath)
  const data = await pdfParse(buffer)
  return [new Document({ pageContent: data.text, metadata: { source: filePath } })]
}

export async function POST() {
  const loader = new DirectoryLoader(path.join(process.cwd(), 'documents'), {
    '.txt': (filePath) => new TextLoader(filePath),
    '.md': (filePath) => new TextLoader(filePath),
    '.pdf': (filePath) => ({
      load: () => loadPDF(filePath)
    })
  })

  const docs = await loader.load()
  const vectorDimensions = 1536

  const client = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY || '',
    // projectId is not a valid property, so it has been removed
  })

  try {
    await createPineconeIndex(client, indexName, vectorDimensions)
    await updatePinecone(client, indexName, docs)
  } catch (err) {
    console.error('Pinecone setup error:', err)
    return NextResponse.json({ error: 'Index creation or update failed' }, { status: 500 })
  }

  return NextResponse.json({
    data: 'Successfully created index and loaded data into Pinecone.'
  })
}
