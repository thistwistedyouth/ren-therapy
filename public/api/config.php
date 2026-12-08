<?php
// THE ONE SETTING: where the server keeps its database. On the live site it is public/data/
// (its .htaccess refuses every web request). On a computer used for testing, set QF_DATA_DIR to a
// folder OUTSIDE the project, so no database file is ever made inside the repo.
declare(strict_types=1);

if (!defined('QF_APP')) { http_response_code(404); exit; }

function qf_data_dir(): string
{
    $d = getenv('QF_DATA_DIR');
    if (is_string($d) && $d !== '') { return rtrim($d, '/\\'); }
    return dirname(__DIR__) . '/data';
}
