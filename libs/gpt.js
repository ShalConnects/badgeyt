import OpenAI from 'openai'
import { logError } from './logger'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const generateText = async (prompt, options = {}) => {
  try {
    const completion = await openai.chat.completions.create({
      model: options.model || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.7,
    })

    return completion.choices[0]?.message?.content || ''
  } catch (error) {
    logError('OpenAI API error', error)
    throw new Error('Failed to generate text')
  }
}

export const generateImage = async (prompt, options = {}) => {
  try {
    const response = await openai.images.generate({
      model: options.model || 'dall-e-3',
      prompt,
      n: options.count || 1,
      size: options.size || '1024x1024',
      quality: options.quality || 'standard',
    })

    return response.data
  } catch (error) {
    logError('OpenAI Image API error', error)
    throw new Error('Failed to generate image')
  }
}

export const analyzeSentiment = async (text) => {
  try {
    const prompt = `Analyze the sentiment of the following text and respond with only one word: positive, negative, or neutral.

Text: "${text}"`

    const result = await generateText(prompt, {
      maxTokens: 10,
      temperature: 0,
    })

    return result.trim().toLowerCase()
  } catch (error) {
    logError('Sentiment analysis error', error)
    return 'neutral'
  }
}

export const generateSummary = async (text, maxLength = 150) => {
  try {
    const prompt = `Summarize the following text in ${maxLength} characters or less:

${text}`

    const summary = await generateText(prompt, {
      maxTokens: Math.ceil(maxLength / 4),
      temperature: 0.3,
    })

    return summary
  } catch (error) {
    logError('Summary generation error', error)
    return text.substring(0, maxLength) + '...'
  }
}
