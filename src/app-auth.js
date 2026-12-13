// 브라우저 진입점: 설정이 있을 때만 Supabase를 불러와 로그인 화면을 붙인다
import config from './config.js';
import { isConfigured } from './cloud.js';
import { mountAuth } from './auth-ui.js';

if (isConfigured(config)) {
  import('https://esm.sh/@supabase/supabase-js@2.49.4')
    .then(({ createClient }) => mountAuth({ win: window, config, createClient }))
    .catch(() => {}); // 로그인 모듈을 못 불러와도 앱은 그대로 쓴다
}
