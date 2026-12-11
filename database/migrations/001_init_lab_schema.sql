BEGIN;

-- 研究组
CREATE TABLE IF NOT EXISTS lab_groups (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug            VARCHAR(80) NOT NULL UNIQUE,
    name            VARCHAR(120) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    cover_image_url TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_visible      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (BTRIM(slug) <> ''),
    CHECK (BTRIM(name) <> '')
);

-- 实验室成员，一个成员只属于一个研究组
CREATE TABLE IF NOT EXISTS lab_members (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id      BIGINT NOT NULL
                  REFERENCES lab_groups(id) ON DELETE RESTRICT,
    name          VARCHAR(100) NOT NULL,
    position      VARCHAR(100) NOT NULL,
    bio           TEXT NOT NULL DEFAULT '',
    avatar_url    TEXT,
    email         VARCHAR(254),
    sort_order    INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_visible    BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (BTRIM(name) <> ''),
    CHECK (BTRIM(position) <> ''),
    CHECK (email IS NULL OR POSITION('@' IN email) > 1)
);

CREATE INDEX IF NOT EXISTS idx_lab_members_group_order
    ON lab_members(group_id, sort_order, id)
    WHERE is_visible = TRUE;

-- 画廊相册
CREATE TABLE IF NOT EXISTS gallery_albums (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug            VARCHAR(80) NOT NULL UNIQUE,
    title           VARCHAR(160) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    cover_image_url TEXT,
    event_date      DATE,
    sort_order      INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_visible      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (BTRIM(slug) <> ''),
    CHECK (BTRIM(title) <> '')
);

-- 相册图片
CREATE TABLE IF NOT EXISTS gallery_images (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    album_id    BIGINT NOT NULL
                REFERENCES gallery_albums(id) ON DELETE RESTRICT,
    image_url   TEXT NOT NULL,
    caption     TEXT NOT NULL DEFAULT '',
    alt_text    TEXT NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
    is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (BTRIM(image_url) <> ''),
    CHECK (BTRIM(alt_text) <> '')
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_album_order
    ON gallery_images(album_id, sort_order, id)
    WHERE is_visible = TRUE;

-- 更新数据时自动维护 updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lab_groups_set_updated_at ON lab_groups;
CREATE TRIGGER lab_groups_set_updated_at
BEFORE UPDATE ON lab_groups
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS lab_members_set_updated_at ON lab_members;
CREATE TRIGGER lab_members_set_updated_at
BEFORE UPDATE ON lab_members
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS gallery_albums_set_updated_at ON gallery_albums;
CREATE TRIGGER gallery_albums_set_updated_at
BEFORE UPDATE ON gallery_albums
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS gallery_images_set_updated_at ON gallery_images;
CREATE TRIGGER gallery_images_set_updated_at
BEFORE UPDATE ON gallery_images
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE lab_groups IS '实验室研究组';
COMMENT ON TABLE lab_members IS '实验室成员，每个成员属于一个研究组';
COMMENT ON TABLE gallery_albums IS '画廊相册';
COMMENT ON TABLE gallery_images IS '相册图片';

COMMIT;