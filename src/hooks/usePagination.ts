import { useCallback, useState } from "react";

interface Options {
  page?: number;
  pageSize?: number;
}

/** state ของการแบ่งหน้า — ใช้คู่กับ <Pagination /> ได้ทุกหน้า */
export function usePagination({ page: initialPage = 1, pageSize: initialSize = 10 }: Options = {}) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialSize);

  // เปลี่ยนจำนวนต่อหน้าแล้วกลับไปหน้า 1 เสมอ ไม่งั้นอาจค้างหน้าที่ไม่มีข้อมูล
  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPage(1);
  }, []);

  return { page, pageSize, setPage, setPageSize };
}
