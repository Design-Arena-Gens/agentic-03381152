declare module "wav-encoder" {
  interface EncodePayload {
    sampleRate: number;
    channelData: Float32Array[];
  }

  const wavEncoder: {
    encode(payload: EncodePayload): Promise<ArrayBuffer>;
  };

  export default wavEncoder;
}
