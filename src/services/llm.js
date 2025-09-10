const axios = require('axios');
require('dotenv').config();
const env = require('../config/env');
const { logger } = require('../middleware/logger');

async function generateTagsAndSummary(campaignDescription) {
  try {

    const response = await axios.post(
      env.groqApiUrl,
      {
        model: env.groqModel,
         messages: [
              {
                role: "system",
                content: "You are a helpful assistant that extracts structured data only in JSON format."
              },
              {
                role: "user",
                content: `Extract a summary and 5 tags from the following text.
        Return only JSON. No explanations.
    
        Text: ${campaignDescription}
    
        Expected JSON format:
        {
          "summary": "string",
          "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
        }`
              }
            ],
            response_format: { type: "json_object" }
          },
          {
            headers: {
              Authorization: `Bearer ${env.groqApiKey}`,
              "Content-Type": "application/json"
            }
          }
        );
        logger.info('response', response.data);
        const result = JSON.parse(response.data.choices[0].message.content);
        return result;
    
  } catch (error) {
    logger.error('generateTagsAndSummary error:', error?.response?.data || error?.message || error);
    // eslint-disable-next-line no-console
    //console.error('generateTagsAndSummary error:', error?.response?.data || error?.message || error);
   return { tags: [], summary: (campaignDescription || '').slice(0, 120) };
  }
}

module.exports = { generateTagsAndSummary };


