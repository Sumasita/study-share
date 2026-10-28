const path = require('path');

// QUIZ + FLASHCARDS (generated once by AI, then saved in the database and reused)
module.exports = function registerQuizRoute(app, { Resource, User, authMiddleware, extractText, generateQuiz }) {
  app.get('/api/resources/:id/quiz', authMiddleware, async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id).select('+quizData');
      if (!resource) return res.json({ success: false, message: 'Resource not found!' });

      // same visibility rule as the resource list: approved, or owner, or admin
      const isOwner = resource.uploader === req.user.username;
      const user = await User.findById(req.user.id);
      const isAdmin = !!user && user.role === 'admin';
      if (resource.status !== 'approved' && !isOwner && !isAdmin) {
        return res.json({ success: false, message: 'Resource not found!' });
      }

      // already generated before: send the saved quiz
      if (resource.quizData) {
        return res.json({ success: true, quiz: resource.quizData, cached: true });
      }

      const filePath = path.join(__dirname, '..', 'uploads', path.basename(resource.file_path));
      const text = await extractText(filePath, resource.file_type);
      const quiz = await generateQuiz({
        title: resource.title,
        category: resource.category,
        text: text || resource.aiSummary || resource.description || ''
      });
      await Resource.findByIdAndUpdate(resource._id, { quizData: quiz });
      res.json({ success: true, quiz, cached: false });
    } catch (err) {
      console.error('Quiz failed:', err.message);
      res.json({ success: false, message: 'Could not create the quiz. Please try again!' });
    }
  });
};