require('dotenv').config();
const mongoose = require('mongoose');
const path = require('path');
const { extractText, analyzeResource } = require('./Services/aiService');
const { embedText } = require('./Services/embeddingService');

const Resource = mongoose.model('Resource', new mongoose.Schema({}, { strict: false }), 'resources');

const buildSearchText = (r) =>
  [r.title, r.description, r.category, r.semester, r.aiSubject, (r.aiTags || []).join(', '), r.aiSummary]
    .filter(Boolean)
    .join('. ');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const all = await Resource.find({});
  console.log('Total resources:', all.length);

  for (const doc of all) {
    const r = doc.toObject();
    try {
      // 1) AI summary and tags, only if missing
      if (!r.aiSummary) {
        try {
          const filePath = path.join(__dirname, 'uploads', path.basename(r.file_path || ''));
          const text = await extractText(filePath, r.file_type);
          const ai = await analyzeResource({
            title: r.title, description: r.description, category: r.category, text
          });
          r.aiSummary = ai.summary;
          r.aiTags = ai.tags;
          r.aiSubject = ai.subject;
          r.aiDifficulty = ai.difficulty;
          r.aiStatus = 'done';
        } catch (err) {
          console.log('  AI skipped for', r.title, '-', err.message);
        }
      }
      // 2) embedding for search
      const embedding = await embedText(buildSearchText(r));
      await Resource.updateOne(
        { _id: r._id },
        { $set: {
            aiSummary: r.aiSummary || '',
            aiTags: r.aiTags || [],
            aiSubject: r.aiSubject || '',
            aiDifficulty: r.aiDifficulty || '',
            aiStatus: r.aiStatus || 'pending',
            embedding
        } }
      );
      console.log('Done:', r.title);
    } catch (err) {
      console.log('Failed:', r.title, '-', err.message);
    }
  }
  console.log('All finished!');
  process.exit(0);
})();