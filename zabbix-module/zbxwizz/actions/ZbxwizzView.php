<?php declare(strict_types = 1);

namespace Modules\ZbxWizz\Actions;

use APP;
use CController;
use CControllerResponseData;
use CUrl;
use CWebUser;

/**
 * Renders the ZbxWizz workbench inside the Zabbix UI.
 */
class ZbxwizzView extends CController {

	public function init(): void {
		$this->disableCsrfValidation();
	}

	protected function checkInput(): bool {
		return true;
	}

	protected function checkPermissions(): bool {
		return $this->getUserType() >= USER_TYPE_ZABBIX_USER
			&& CWebUser::isLoggedIn()
			&& !CWebUser::isGuest();
	}

	protected function doAction(): void {
		$module = APP::ModuleManager()->getModule('zbxwizz');
		$relative_path = $module !== null
			? $module->getRelativePath()
			: 'modules/zbxwizz';

		// Served from assets/workbench (not assets/app): Zabbix nginx denies "/app/" and "/vendor/" URLs.
		$app_url = (new CUrl($relative_path.'/assets/workbench/index.html'))->getUrl();

		$this->setResponse(new CControllerResponseData([
			'title' => _('ZbxWizz'),
			'app_url' => $app_url
		]));
	}
}
