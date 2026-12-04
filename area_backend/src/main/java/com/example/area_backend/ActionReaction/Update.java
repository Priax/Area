package com.example.area_backend.ActionReaction;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.area_backend.TableDb.Actions.ActionsRepo;
import com.example.area_backend.TableDb.Actions.ActionsTable;
import com.example.area_backend.TableDb.Reactions.ReactionsRepo;

@Component
public class Update {

    @Autowired
    private Create create;
    @Autowired
    private ActionsRepo actionsRepo;
    @Autowired
    private ReactionsRepo reactionsRepo;

    @Transactional
    public boolean replace(ActionsTable action, ActionReaction actionReaction)
    {
        if (!this.create.checkData(actionReaction, actionReaction.getReactionsList())) {
            return (false);
        }
        action.setService(actionReaction.getServiceAction());
        action.setValues(actionReaction.getActionValues());
        action.setActionName(actionReaction.getActionName());
        action.setDate(LocalDate.parse(actionReaction.getDate()));
        ActionsTable saved = this.actionsRepo.save(action);
        this.reactionsRepo.deleteAll(this.reactionsRepo.findByActionTable(saved));
        this.create.saveReactions(saved, actionReaction.getReactionsList());
        return (true);
    }
}
