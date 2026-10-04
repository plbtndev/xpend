-- Up Migration
CREATE TABLE expenses (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  category_id  uuid,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  description  text NOT NULL DEFAULT '' CHECK (length(description) <= 200),
  spent_on     date NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (category_id, user_id)
    REFERENCES categories (id, user_id)
    ON DELETE SET NULL (category_id)
);

CREATE INDEX expenses_user_id_spent_on_idx ON expenses (user_id, spent_on DESC);
CREATE INDEX expenses_category_id_idx ON expenses (category_id);

CREATE TRIGGER expenses_set_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Down Migration
DROP TABLE expenses;
