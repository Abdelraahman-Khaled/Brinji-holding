-- Optional questions and answers under an article, per language
ALTER TABLE "PostTranslation" ADD COLUMN "faq" JSONB NOT NULL DEFAULT '[]';
