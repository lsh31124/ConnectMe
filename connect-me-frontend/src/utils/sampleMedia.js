/**
 * 파일 올리기 API(POST /upload)가 아직 없어서, 주고받은 파일이 없을 때 화면에 대신 보여주는 예시.
 * 업로드가 생기면 이 파일과 MediaPanel의 예시 안내를 지운다.
 */
const SCENES = ['arch', 'hills', 'forest', 'sunset', 'sea']

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

export const samplePhotos = Array.from({ length: 17 }, (_, i) => ({
  id: `sample-photo-${i + 1}`,
  fileName: `예시 ${i + 1}`,
  scene: SCENES[i % SCENES.length],
}))

export const sampleFiles = [
  { id: 'sample-file-1', fileName: '프로젝트_가이드_v2.pdf', fileSize: 2516582, createdAt: daysAgo(0) },
  { id: 'sample-file-2', fileName: '디자인_명세서.docx', fileSize: 862208, createdAt: daysAgo(1) },
  { id: 'sample-file-3', fileName: '4분기_예산_최종.xlsx', fileSize: 1258291, createdAt: daysAgo(4) },
]
