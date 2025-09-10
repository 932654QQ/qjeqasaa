// API密钥管理器 - 实现轮询逻辑
// 使用环境变量而不是硬编码的密钥
const apiKeys = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4,
  process.env.GEMINI_API_KEY_5,
  process.env.GEMINI_API_KEY_6,
  process.env.GEMINI_API_KEY_7,
  process.env.GEMINI_API_KEY_8
].filter(key => key && key !== ''); // 过滤掉空值

let currentIndex = 0;

function getNextApiKey() {
  if (apiKeys.length === 0) {
    throw new Error('No API keys configured. Please set GEMINI_API_KEY environment variables.');
  }
  const key = apiKeys[currentIndex];
  currentIndex = (currentIndex + 1) % apiKeys.length;
  return key;
}

function getAllApiKeys() {
  return apiKeys;
}

module.exports = {
  getNextApiKey,
  getAllApiKeys
};