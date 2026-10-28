const { embedText, cosineSimilarity } = require("./Services/embeddingService");

(async () => {
  console.log("Model load ho raha hai (pehli baar 1-2 minute lag sakte hain)...");
  const a = await embedText("deadlock in operating systems");
  const b = await embedText("process synchronization and resource allocation");
  const c = await embedText("chocolate cake recipe");
  console.log("Vector size:", a.length);
  console.log("OS vs OS-related text:", cosineSimilarity(a, b).toFixed(3));
  console.log("OS vs cake recipe:   ", cosineSimilarity(a, c).toFixed(3));
})();