export interface TranscriptionResult {
  text: string;
  confidence?: number;
  language?: string;
}

export interface ISpeechService {
  transcribe(audioBuffer: Buffer, mimeType: string): Promise<TranscriptionResult>;
  synthesize(text: string): Promise<Buffer>;
}
