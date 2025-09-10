const https = require('https');
const { getNextApiKey } = require('./utils/apiKeyManager');

exports.handler = async (event, context) => {
  // 处理CORS预检请求
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
      },
      body: ''
    };
  }

  try {
    // 从路径中提取Gemini API端点
    const path = event.path.replace('/.netlify/functions/gemini-proxy/', '');
    
    // 获取下一个API密钥（轮询）
    const apiKey = getNextApiKey();
    
    // 解析查询参数
    const queryString = event.queryStringParameters ? 
      new URLSearchParams(event.queryStringParameters).toString() : '';
    
    // 构建目标URL
    const targetUrl = `https://generativelanguage.googleapis.com/${path}${queryString ? '?' + queryString : ''}`;
    
    // 准备请求选项
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/${path}${queryString ? '?' + queryString : ''}`,
      method: event.httpMethod,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      }
    };

    // 处理POST数据
    let postData = null;
    if (event.httpMethod === 'POST' || event.httpMethod === 'PUT') {
      postData = event.body;
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    // 发送请求到Gemini API
    const response = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: {
              'Content-Type': res.headers['content-type'] || 'application/json',
            },
            body: data
          });
        });
      });

      req.on('error', (error) => {
        reject({
          statusCode: 500,
          body: JSON.stringify({ error: error.message })
        });
      });

      if (postData) {
        req.write(postData);
      }
      req.end();
    });

    // 返回响应给客户端
    return {
      statusCode: response.statusCode,
      headers: {
        'Content-Type': response.headers['Content-Type'],
        'Access-Control-Allow-Origin': '*'
      },
      body: response.body
    };

  } catch (error) {
    console.error('Proxy error:', error);
    
    return {
      statusCode: error.statusCode || 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ 
        error: error.message || 'Internal Server Error' 
      })
    };
  }
};