# Apple iTunes 백업 분석 보고서

> **Claude Code 인계용 문서** — 이 파일은 Claude (claude.ai)가 백업 디렉토리를 분석한 결과입니다.
> 아래 내용을 바탕으로 후속 작업(사진 분류, 파일 추출 등)을 이어서 진행하세요.

---

## 1. 백업 기본 정보

| 항목 | 값 |
|------|-----|
| 기기명 | HYUN's iPad Pro 12.9" (6th generation) |
| 제품명 | iPad Pro (12.9-inch) (6th generation) |
| iOS 버전 | 18.7.1 |
| 시리얼 번호 | XY4PJFM7L6 |
| 백업 UUID | 2685724A-B644-4533-AFEE-0F962621DB2E |
| 마지막 백업 일시 | 2026-01-07 11:01:55 (KST 기준 오후 8:01) |
| 백업 유형 | **증분 백업 (Incremental)** — 전체 백업 아님 |
| 백업 포맷 버전 | 10.0 |
| 암호화 여부 | **비암호화** (IsEncrypted: False) |
| 기기 패스코드 설정 | 있음 (WasPasscodeSet: True) |
| iTunes 버전 | 12.13.9.1 |
| 상태 | finished (정상 완료) |

---

## 2. 백업 디렉토리 구조

```
00008112-001A21DA1E3BC01E\
├── Info.plist          # 기기 메타데이터
├── Manifest.db         # 파일 목록 SQLite DB (핵심)
├── Manifest.plist      # 백업 설정 및 앱 목록
├── Status.plist        # 백업 상태
└── 00\ ~ ff\           # 256개 해시 폴더 (실제 백업 파일 저장)
```

### 파일 접근 방법

```python
import sqlite3
conn = sqlite3.connect(r'Manifest.db')
c = conn.cursor()

# 특정 파일 찾기
c.execute("SELECT fileID, relativePath, domain FROM Files WHERE relativePath LIKE '%.jpg'")

# fileID로 실제 파일 경로 계산
# 실제 경로 = {backup_dir}\{fileID[0:2]}\{fileID}
# 예: fileID = "abc123..." → backup_dir\ab\abc123...
```

---

## 3. 파일 통계

| 항목 | 수량 |
|------|------|
| 전체 항목 수 | 76,635개 |
| 일반 파일 (flags=1) | 65,588개 |
| 디렉토리 (flags=2) | ~5,000개+ |
| 해시 폴더 수 | 256개 (00~ff) |

---

## 4. 도메인별 파일 분포

| 순위 | 도메인 | 파일 수 | 비고 |
|------|--------|---------|------|
| 1 | `AppDomain-au.com.savageinteractive.procreate` | **57,030개** | 전체의 **74%** — Procreate 그림 앱 |
| 2 | `AppDomain-com.goodnotesapp.x` | 3,530개 | GoodNotes 필기 앱 |
| 3 | `HomeDomain` | 2,867개 | 시스템 설정, 연락처 등 |
| 4 | `AppDomain-com.lofopi.art-set-4` | 2,189개 | Art Set 4 그림 앱 |
| 5 | `AppDomain-com.netflix.Netflix` | 609개 | Netflix |
| 6 | `CameraRollDomain` | **498개** | 사진/동영상 메타데이터 |
| 7 | `AppDomainGroup-group.com.google.YouTube` | 401개 | YouTube |
| 8 | `AppDomain-com.google.chrome.ios` | 376개 | Chrome 브라우저 |
| 9 | `AppDomainGroup-group.com.apple.store.Jolly` | 304개 | App Store |
| 10 | `AppDomain-com.nhncorp.NaverSearch` | 285개 | 네이버 |

---

## 5. 미디어 파일 상세

### 5-1. 카메라 롤 (CameraRollDomain)

| 형식 | 파일 수 |
|------|---------|
| .jpg / .JPG | 246개 |
| .PNG | 10개 |
| .HEIC | 12개 |
| .MOV | 1개 |
| **합계** | **498개** (메타데이터 포함) |

> **주의**: 카메라 롤 원본 사진은 iCloud Photo Library에 저장되어 있을 가능성이 높습니다.
> 이 백업의 `CameraRollDomain`에는 썸네일/메타데이터만 포함될 수 있습니다.
> 실제 원본 확인은 파일 크기를 통해 검증하세요.

경로 패턴:
```
Media/PhotoData/Metadata/DCIM/101APPLE/IMG_XXXX.JPG  ← 메타데이터
Media/PhotoData/Mutations/DCIM/101APPLE/IMG_XXXX/Adjustments/FullSizeRender.jpg  ← 편집본
```

### 5-2. Procreate (au.com.savageinteractive.procreate)

| 항목 | 값 |
|------|-----|
| 전체 파일 수 | 57,030개 |
| 일반 파일 (flags=1) | 53,877개 |
| 디렉토리 (flags=2) | 3,153개 |

> Procreate는 각 그림 파일(`.procreate`)을 디렉토리처럼 패키지로 저장합니다.
> 각 작업물은 레이어, 썸네일, 타임랩스 영상 등 수십~수백 개의 파일로 구성됩니다.

---

## 6. 작업 제안 (Claude Code 후속 태스크)

### 우선순위 높음

- [ ] **사진 추출 스크립트 작성**
  - `CameraRollDomain` 파일을 `Manifest.db`에서 조회
  - `fileID`로 실제 백업 파일 경로 계산 후 복사
  - 날짜별/형식별 폴더로 정리

- [ ] **Procreate 파일 추출**
  - `.procreate` 패키지 단위로 묶어서 추출
  - 작업물 개수 및 총 용량 파악

### 선택 사항

- [ ] **AI 기반 사진 분류** (최초 대화 주제)
  - 추출된 사진을 Claude Vision API로 분석
  - 장소/인물/주제별 자동 태깅 및 폴더 분류

- [ ] **GoodNotes 파일 추출**
  - `AppDomain-com.goodnotesapp.x` 도메인 (3,530개)

---

## 7. 유용한 쿼리 모음

```python
import sqlite3
conn = sqlite3.connect(r'C:\Users\neuez\Apple\MobileSync\Backup\00008112-001A21DA1E3BC01E\Manifest.db')
c = conn.cursor()

# 카메라 롤 전체 파일 목록
c.execute("""
    SELECT fileID, relativePath
    FROM Files
    WHERE domain = 'CameraRollDomain' AND flags = 1
    ORDER BY relativePath
""")

# Procreate 파일 목록
c.execute("""
    SELECT fileID, relativePath
    FROM Files
    WHERE domain = 'AppDomain-au.com.savageinteractive.procreate' AND flags = 1
    ORDER BY relativePath
""")

# fileID로 실제 파일 경로 계산
def get_file_path(backup_dir, file_id):
    return os.path.join(backup_dir, file_id[:2], file_id)
```

---

## 8. 환경 정보

| 항목 | 값 |
|------|-----|
| 백업 경로 | `C:\Users\neuez\Apple\MobileSync\Backup\00008112-001A21DA1E3BC01E` |
| 분석 도구 | Python 3.11.4 (Anaconda), SQLite3 |
| 분석 일시 | 2026-06-06 |
| 분석 수행 | Claude Sonnet 4.6 (claude.ai) |
