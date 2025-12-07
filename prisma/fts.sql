-- Create FTS5 table
CREATE VIRTUAL TABLE IF NOT EXISTS ArticleFTS
USING fts5(
  title,
  summary,
  content,
  content='Article'
);

-- Trigger to sync inserts
CREATE TRIGGER IF NOT EXISTS article_ai AFTER INSERT ON Article
BEGIN
  INSERT INTO ArticleFTS(rowid, title, summary, content)
  VALUES (new.id, new.title, new.summary, new.content);
END;

-- Trigger to sync updates
CREATE TRIGGER IF NOT EXISTS article_au AFTER UPDATE ON Article
BEGIN
  UPDATE ArticleFTS
  SET title=new.title,
      summary=new.summary,
      content=new.content
  WHERE rowid=new.id;
END;

-- Trigger to sync deletes
CREATE TRIGGER IF NOT EXISTS article_ad AFTER DELETE ON Article
BEGIN
  DELETE FROM ArticleFTS WHERE rowid=old.id;
END;

-- Initial population of table
INSERT INTO ArticleFTS(rowid, title, summary, content)
SELECT id, title, summary, content FROM Article
WHERE id NOT IN (SELECT rowid FROM ArticleFTS);
