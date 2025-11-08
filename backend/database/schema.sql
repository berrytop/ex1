-- MariaDB Todo Database Schema
-- Database: todo
-- User: root (password: 1234)

-- 데이터베이스 생성 (이미 존재하면 무시)
CREATE DATABASE IF NOT EXISTS todo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 데이터베이스 사용
USE todo;

-- 기존 테이블이 있으면 삭제 (선택사항 - 주의해서 사용)
-- DROP TABLE IF EXISTS todos;

-- todos 테이블 생성
CREATE TABLE IF NOT EXISTS todos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '할 일 고유 ID',
  text VARCHAR(255) NOT NULL COMMENT '할 일 내용',
  completed TINYINT(1) NOT NULL DEFAULT 0 COMMENT '완료 여부 (0: 미완료, 1: 완료)',
  due_at DATETIME NULL COMMENT '마감일시',
  completed_at DATETIME NULL COMMENT '완료일시',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  PRIMARY KEY (id),
  INDEX idx_completed (completed),
  INDEX idx_due_at (due_at),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='할 일 목록 테이블';

-- 테이블 구조 확인
DESCRIBE todos;

