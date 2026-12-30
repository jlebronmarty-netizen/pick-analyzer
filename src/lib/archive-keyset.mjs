// Stop only on an empty page. A gateway may serve fewer rows than requested.
export async function* pages(read, size, deadline, clock = Date.now) {
 let after = '';
 for (;;) {
  if (clock() >= deadline) throw new Error('CYCLE_BUDGET');
  const {data, error} = await read(after, size);
  if (error || !Array.isArray(data)) throw new Error('PAGE_UNAVAILABLE');
  if (!data.length) return;
  if (data.length > size) throw new Error('INVALID_PAGE_SIZE');
  for (const row of data) {
   if (typeof row.id !== 'string' || row.id <= after) throw new Error('NON_MONOTONIC_CURSOR');
   after = row.id;
  }
  yield data;
 }
}

// For the existing reports that require a full array. Bound each request and fail the
// complete read explicitly if the cycle expires, instead of returning partial history.
export async function readById(queryForPage, maxMilliseconds=60000) {
 const deadline=Date.now()+maxMilliseconds, result=[];
 const read=async(after,size)=>{
  let query=queryForPage().order('id',{ascending:true}).limit(size);
  if(after)query=query.gt('id',after);
  return await query.abortSignal(AbortSignal.timeout(Math.max(1,Math.min(15000,deadline-Date.now()))));
 };
 for await(const page of pages(read,500,deadline))result.push(...page);
 return result;
}
