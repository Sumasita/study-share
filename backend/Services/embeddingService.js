let extractorPromise = null;

// Model sirf pehli baar load hota hai, phir yaad rehta hai
function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = import("@huggingface/transformers")
      .then(({ pipeline }) =>
        pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2")
      )
      .catch((err) => {
        extractorPromise = null; // agle try par dobara koshish ho
        throw err;
      });
  }
  return extractorPromise;
}

// Text ko numbers ki list (embedding) mein badalna
async function embedText(text) {
  const extractor = await getExtractor();
  const output = await extractor(String(text || "").slice(0, 2000), {
    pooling: "mean",
    normalize: true,
  });
  return Array.from(output.data);
}

// Do embeddings kitni milti hain (1 = bilkul same matlab, 0 = koi taluq nahi)
function cosineSimilarity(a, b) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot; // vectors normalized hain, to dot product hi cosine hai
}

module.exports = { embedText, cosineSimilarity };