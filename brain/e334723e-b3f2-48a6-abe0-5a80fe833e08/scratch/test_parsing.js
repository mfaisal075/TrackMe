const parseAIResponse = (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error("Empty or invalid response from AI");
  }

  try {
    const startIndex = text.indexOf('{');
    const endIndex = text.lastIndexOf('}');
    
    if (startIndex === -1 || endIndex === -1) {
      throw new Error("No JSON object found in response");
    }
    
    const jsonString = text.substring(startIndex, endIndex + 1);
    return JSON.parse(jsonString);
  } catch (error) {
    return { error: error.message };
  }
};

const tests = [
  'Here is the JSON: {"insights": ["test"]}',
  '{"insights": ["direct"]}',
  'No json here',
  null,
  { test: 1 }
];

tests.forEach(t => console.log(`Input: ${JSON.stringify(t)} -> Result:`, parseAIResponse(t)));
