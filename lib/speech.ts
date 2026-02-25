// iFlytek Speech Recognition (科大讯飞语音识别)
import CryptoJS from 'crypto-js'

const XUNFEI_APPID = process.env.XUNFEI_APPID || ''
const XUNFEI_API_KEY = process.env.XUNFEI_API_KEY || ''
const XUNFEI_API_SECRET = process.env.XUNFEI_API_SECRET || ''

interface SpeechConfig {
  onResult: (text: string, isFinal: boolean) => void
  onError: (error: string) => void
  onStart?: () => void
  onEnd?: () => void
}

let recognition: any = null
let webSocket: WebSocket | null = null

// Generate authentication signature for iFlytek WebSocket
function generateAuthUrl(): string {
  const host = 'rtasr.xfyun.cn'
  const path = '/v1/ws'
  const date = new Date().toUTCString()

  const signatureOrigin = 'host: ' + host + '\ndate: ' + date + '\nGET ' + path + ' HTTP/1.1'
  const signature = CryptoJS.HmacSHA256(signatureOrigin, XUNFEI_API_SECRET).toString(CryptoJS.enc.Base64)
  const authorizationOrigin = 'api_key="' + XUNFEI_API_KEY + '", algorithm="hmac-sha256", headers="host date request-line", signature="' + signature + '"'
  const authorization = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(authorizationOrigin))

  return 'wss://' + host + path + '?authorization=' + authorization + '&date=' + encodeURIComponent(date) + '&host=' + host
}

// Browser native Speech Recognition (fallback)
export function initNativeSpeech(config: SpeechConfig) {
  // @ts-ignore - SpeechRecognition is not in standard TypeScript types
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    config.onError('您的浏览器不支持语音识别功能')
    return null
  }

  recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.continuous = true
  recognition.interimResults = true

  recognition.onstart = () => {
    config.onStart?.()
  }

  recognition.onresult = (event: any) => {
    let interimTranscript = ''
    let finalTranscript = ''

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript
      if (event.results[i].isFinal) {
        finalTranscript += transcript
        config.onResult(transcript, true)
      } else {
        interimTranscript += transcript
        config.onResult(transcript, false)
      }
    }
  }

  recognition.onerror = (event: any) => {
    config.onError(event.error)
    config.onEnd?.()
  }

  recognition.onend = () => {
    config.onEnd?.()
  }

  return recognition
}

// iFlytek WebSocket Speech Recognition
export function initIFlytekSpeech(config: SpeechConfig) {
  if (!XUNFEI_APPID || !XUNFEI_API_KEY || !XUNFEI_API_SECRET) {
    config.onError('请配置科大讯飞语音识别密钥')
    return null
  }

  try {
    const authUrl = generateAuthUrl()
    webSocket = new WebSocket(authUrl)

    webSocket.onopen = () => {
      config.onStart?.()
    }

    webSocket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.cn && data.cn.st && data.cn.st.rt && data.cn.st.rt.length > 0) {
        const text = data.cn.st.rt[0].ws.map((w: any) => w.cw.map((c: any) => c.w).join('')).join('')
        const isFinal = data.cn.st.type === '1'
        config.onResult(text, isFinal)
      }
    }

    webSocket.onerror = (error) => {
      config.onError('语音识别连接错误')
      config.onEnd?.()
    }

    webSocket.onclose = () => {
      config.onEnd?.()
    }

    return webSocket
  } catch (error) {
    config.onError('初始化语音识别失败')
    return null
  }
}

// Start recording using MediaRecorder API
export async function startRecording(audioContext: AudioContext): Promise<MediaRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })

  const source = audioContext.createMediaStreamSource(stream)
  const processor = audioContext.createScriptProcessor(4096, 1, 1)

  source.connect(processor)
  processor.connect(audioContext.destination)

  processor.onaudioprocess = (e) => {
    const audioData = e.inputBuffer.getChannelData(0)
    if (webSocket && webSocket.readyState === WebSocket.OPEN) {
      // Convert to PCM 16-bit
      const pcmData = new Int16Array(audioData.length)
      for (let i = 0; i < audioData.length; i++) {
        pcmData[i] = Math.max(-32768, Math.min(32767, audioData[i] * 32768))
      }
      webSocket.send(pcmData.buffer)
    }
  }

  return mediaRecorder
}

// Stop recording
export function stopRecording(mediaRecorder: MediaRecorder) {
  mediaRecorder.stop()
  mediaRecorder.stream.getTracks().forEach((track) => track.stop())
}

// Stop speech recognition
export function stopSpeech() {
  if (recognition) {
    recognition.stop()
    recognition = null
  }
  if (webSocket) {
    webSocket.close()
    webSocket = null
  }
}

// Check if browser supports speech recognition
// Check if browser supports speech recognition
export function isSpeechSupported(): boolean {
  // @ts-ignore
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}
