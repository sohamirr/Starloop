import Image from 'next/image'

export function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <Image
        src="/icon.png"
        alt="StarLoop AI logo"
        width={32}
        height={32}
        className="size-8 rounded-lg object-contain"
        priority
      />
      <span className="text-lg font-semibold tracking-tight">
        StarLoop <span className="text-primary">AI</span>
      </span>
    </div>
  )
}
