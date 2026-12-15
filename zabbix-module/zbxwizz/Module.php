<?php declare(strict_types = 1);

namespace Modules\ZbxWizz;

use APP;
use CMenuItem;
use Zabbix\Core\CModule;

/**
 * Registers ZbxWizz under Data collection in the main menu.
 */
class Module extends CModule {

	public function init(): void {
		$item = (new CMenuItem(_('ZbxWizz')))->setAction('zbxwizz.view');

		$submenu = APP::Component()->get('menu.main')
			->findOrAdd(_('Data collection'))
			->getSubmenu();

		if ($submenu->find(_('Hosts')) !== null) {
			$submenu->insertAfter(_('Hosts'), $item);
		}
		else {
			$submenu->add($item);
		}
	}
}
