#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "sherpa-onnx/c-api/c-api.h"
int main(int c,char**v){ SherpaOnnxSpeakerEmbeddingExtractorConfig k; memset(&k,0,sizeof k); k.model=v[1]; k.num_threads=2; k.provider="cpu"; const SherpaOnnxSpeakerEmbeddingExtractor*e=SherpaOnnxCreateSpeakerEmbeddingExtractor(&k); if(!e) return 1; int d=SherpaOnnxSpeakerEmbeddingExtractorDim(e); char z[4096];
 while(fgets(z,sizeof z,stdin)){ z[strcspn(z,"\n")]=0; const SherpaOnnxWave*w=SherpaOnnxReadWave(z); if(!w){printf("\n");continue;} const SherpaOnnxOnlineStream*s=SherpaOnnxSpeakerEmbeddingExtractorCreateStream(e); SherpaOnnxOnlineStreamAcceptWaveform(s,w->sample_rate,w->samples,w->num_samples); SherpaOnnxOnlineStreamInputFinished(s); const float*x=SherpaOnnxSpeakerEmbeddingExtractorComputeEmbedding(e,s); for(int i=0;i<d;i++) printf("%.5f ",x[i]); printf("\n"); fflush(stdout); SherpaOnnxSpeakerEmbeddingExtractorDestroyEmbedding(x); SherpaOnnxDestroyOnlineStream(s); SherpaOnnxFreeWave(w);} return 0; }
