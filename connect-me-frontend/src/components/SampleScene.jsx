const SCENES = {
  arch: (
    <>
      <path fill="#e08a5b" d="M0 0h100v100H0z" />
      <path fill="#c96f43" d="M0 74h100v26H0z" />
      <path fill="#a9552f" d="M36 74V42a16 16 0 0132 0v32z" />
      <path fill="#f0ab82" d="M24 74h56v6H24zM18 80h68v6H18z" />
      <circle cx="16" cy="70" r="8" fill="#f4c3a2" />
    </>
  ),
  hills: (
    <>
      <path fill="#a9cdec" d="M0 0h100v100H0z" />
      <path fill="#7fa7bd" d="M0 44l24-14 22 12 26-18 28 18v58H0z" />
      <path fill="#5f9260" d="M0 62q28-22 54-4t46-8v50H0z" />
      <path fill="#3f7447" d="M0 82q34-22 62-6t38-4v28H0z" />
    </>
  ),
  forest: (
    <>
      <path fill="#cfe0a8" d="M0 0h100v100H0z" />
      <path fill="#7fa365" d="M0 70h100v30H0z" />
      <path fill="#e2c48d" d="M44 70h12l16 30H28z" />
      <path fill="#35553a" d="M6 0h9v84H6zM24 0h6v76h-6zM70 0h6v76h-6zM86 0h9v84h-9z" />
      <path fill="#57794c" d="M38 0h4v70h-4zM59 0h4v70h-4z" />
    </>
  ),
  sunset: (
    <>
      <path fill="#f8a65a" d="M0 0h100v100H0z" />
      <path fill="#fbc77c" d="M0 34h100v28H0z" />
      <circle cx="50" cy="52" r="13" fill="#fff0c4" />
      <path fill="#7a4a55" d="M0 62h100v38H0z" />
      <path fill="#e9a26d" d="M40 66h20v3H40zM36 74h28v3H36zM43 82h14v3H43z" />
    </>
  ),
  sea: (
    <>
      <path fill="#7dbdf0" d="M0 0h100v100H0z" />
      <path fill="#5d8570" d="M0 44q20-10 44-4t56-2v10H0z" />
      <path fill="#2795b5" d="M0 48h100v52H0z" />
      <path fill="#54bccb" d="M0 78h100v22H0z" />
      <path fill="#fff" d="M34 62h38l-7 10H41zM48 52h12v8H48z" />
    </>
  ),
}

/** 예시 사진 자리에 들어가는 그림 */
export default function SampleScene({ scene, className }) {
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {SCENES[scene]}
    </svg>
  )
}
