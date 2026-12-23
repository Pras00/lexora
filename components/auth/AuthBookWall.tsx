import Image from 'next/image';

interface WallBook {
  readonly title: string;
  readonly cover: string;
  readonly shelf: string;
}

const WALL_COLUMNS: ReadonlyArray<{
  readonly id: string;
  readonly trackClass: string;
  readonly offsetClass: string;
  readonly hiddenClass?: string;
  readonly books: ReadonlyArray<WallBook>;
}> = [
  {
    id: 'col-1',
    trackClass: 'auth-wall-track-up',
    offsetClass: '',
    books: [
      { title: 'Laut Bercerita', cover: '/covers/laut-bercerita.jpg', shelf: 'Rak D-08' },
      { title: 'Bumi Manusia', cover: '/covers/bumi-manusia.jpg', shelf: 'Rak C-01' },
      { title: 'Filosofi Teras', cover: '/covers/filosofi-teras.jpg', shelf: 'Rak F-03' },
      { title: 'Sapiens', cover: '/covers/sapiens.jpg', shelf: 'Rak E-02' },
    ],
  },
  {
    id: 'col-2',
    trackClass: 'auth-wall-track-down',
    offsetClass: 'pt-10',
    books: [
      { title: 'Laskar Pelangi', cover: '/covers/laskar-pelangi.jpg', shelf: 'Rak C-04' },
      { title: 'Gadis Kretek', cover: '/covers/gadis-kretek.jpg', shelf: 'Rak D-11' },
      { title: 'Atomic Habits', cover: '/covers/atomic-habits.jpg', shelf: 'Rak B-07' },
      { title: 'Cantik Itu Luka', cover: '/covers/cantik-itu-luka.jpg', shelf: 'Rak C-09' },
    ],
  },
  {
    id: 'col-3',
    trackClass: 'auth-wall-track-up-slow',
    offsetClass: 'pt-4',
    hiddenClass: 'hidden xl:block',
    books: [
      { title: 'Pulang Pergi', cover: '/covers/pulang-pergi.jpg', shelf: 'Rak D-02' },
      { title: 'Psychology of Money', cover: '/covers/psychology-of-money.jpg', shelf: 'Rak B-12' },
      { title: 'Kosmos', cover: '/covers/kosmos.jpg', shelf: 'Rak A-05' },
      { title: 'Thinking, Fast and Slow', cover: '/covers/thinking-fast-slow.jpg', shelf: 'Rak B-03' },
    ],
  },
];

interface AuthBookWallProps {
  readonly ambient?: boolean;
}

export function AuthBookWall({ ambient = false }: Readonly<AuthBookWallProps>) {
  return (
    <div
      aria-hidden="true"
      className={`auth-wall-container auth-wall-mask pointer-events-none select-none absolute inset-y-0 right-0 overflow-hidden ${
        ambient
          ? 'w-[62%] opacity-22'
          : 'w-[58%] xl:w-[60%] opacity-65 xl:opacity-95 pointer-events-auto'
      }`}
    >
      <div className="flex h-full justify-end gap-3.5 xl:gap-4 pr-3 xl:pr-6 -rotate-3 scale-105 origin-center">
        {WALL_COLUMNS.map((col) => (
          <div
            key={col.id}
            className={`w-30 xl:w-36 shrink-0 ${col.offsetClass} ${col.hiddenClass ?? ''}`}
          >
            <div className={`flex flex-col gap-3.5 xl:gap-4 ${col.trackClass}`}>
              {/* Render ganda untuk seamless infinite vertical loop */}
              {[...col.books, ...col.books].map((book, idx) => {
                const isClone = idx >= col.books.length;
                return (
                  <div
                    key={`${col.id}-${book.title}-${isClone ? 'dup' : 'orig'}`}
                    className="group/cover relative aspect-2/3 w-full rounded-xl overflow-hidden bg-lib-ink shadow-[0_18px_38px_-14px_rgba(7,8,24,0.68)] ring-1 ring-white/14 transition-transform duration-300 hover:scale-[1.03]"
                  >
                    <Image
                      src={book.cover}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 144px, 120px"
                      className="object-cover"
                      priority={!isClone && col.id === 'col-1' && idx < 2}
                    />
                    <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/35 to-transparent p-2.5 opacity-0 group-hover/cover:opacity-100 transition-opacity duration-200">
                      <p className="text-[11px] font-semibold text-white truncate leading-tight">
                        {book.title}
                      </p>
                      <p className="text-[10px] text-white/75 truncate">
                        {book.shelf}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
