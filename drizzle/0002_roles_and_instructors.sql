CREATE TYPE app_role AS ENUM ('learner', 'instructor', 'admin');

CREATE TABLE app_user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'learner',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT app_user_roles_user_role_uq UNIQUE (user_id, role)
);
CREATE INDEX app_user_roles_role_idx ON app_user_roles(role);

CREATE TABLE course_instructors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT course_instructors_course_user_uq UNIQUE (course_id, user_id)
);
CREATE INDEX course_instructors_user_idx ON course_instructors(user_id);

INSERT INTO app_user_roles (user_id, role)
SELECT id, 'learner'::app_role FROM app_users
ON CONFLICT (user_id, role) DO NOTHING;
